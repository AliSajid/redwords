import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';
import { eq } from 'drizzle-orm';
import { migrate } from 'drizzle-orm/libsql/migrator';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { admin } from 'better-auth/plugins/admin';
import { user, session, account, verification } from '../src/lib/server/db/schema.ts';
import { rmSync } from 'node:fs';

const dbUrl = process.env.TURSO_DB_URL ?? 'file:./redwords.smoke.db';
const dbToken = process.env.TURSO_DB_TOKEN ?? 'smoke';
const secret = process.env.BETTER_AUTH_SECRET ?? 'smoke-test-secret';
const baseURL = process.env.PUBLIC_BETTER_AUTH_URL ?? 'http://localhost:5173';

const adminEmail = (process.env.ADMIN_EMAIL ?? 'admin@redwords.local').toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD ?? 'admin12345';
const adminName = process.env.ADMIN_NAME ?? 'Administrator';

const migrationsFolder = 'src/lib/server/db';

function resetDatabase() {
  if (dbUrl.startsWith('file:')) {
    const path = dbUrl.slice('file:'.length);
    for (const suffix of ['', '-journal', '-wal', '-shm']) {
      try {
        rmSync(path + suffix, { force: true });
      } catch {
        // ignore missing files
      }
    }
    console.log(`Reset local database at ${path}`);
  } else {
    console.log('Skipping reset for remote database URL');
  }
}

async function main() {
  if (!dbUrl.startsWith('file:')) {
    console.error('Smoke setup only runs against a local file database. Refusing remote TURSO_DB_URL.');
    process.exit(1);
  }
  resetDatabase();

  const client = createClient({ url: dbUrl, authToken: dbToken });
  const db = drizzle(client, { schema: { user, session, account, verification } });

  console.log('Applying migrations...');
  await migrate(db, { migrationsFolder });

  const auth = betterAuth({
    database: drizzleAdapter(db, {
      provider: 'sqlite',
      schema: { user, session, account, verification },
    }),
    emailAndPassword: {
      enabled: true,
      autoSignIn: false,
    },
    plugins: [admin()],
    secret,
    baseURL,
  });

  const existing = await db.select().from(user).where(eq(user.email, adminEmail));

  if (existing.length > 0) {
    const found = existing[0];
    if (found.role === 'admin') {
      console.log(`Admin already exists: ${found.email} (role: ${found.role}).`);
      return;
    }
    console.error(`Refusing to promote existing non-admin account ${found.email} to admin.`);
    console.error('A non-admin user already registered this email. Delete the account or choose a different ADMIN_EMAIL.');
    process.exit(1);
  }

  console.log(`Creating admin user ${adminEmail}...`);
  const result = await auth.api.signUpEmail({
    body: {
      name: adminName,
      email: adminEmail,
      password: adminPassword,
    },
  });

  if (!result.user) {
    console.error('Failed to create admin user: signUpEmail returned no user.');
    process.exit(1);
  }

  await db.update(user).set({ role: 'admin' }).where(eq(user.email, adminEmail));

  console.log(`Admin user created: ${result.user.email} (id: ${result.user.id}).`);
  console.log(`Login with: ${adminEmail} / ${adminPassword}`);
}

main().catch((err) => {
  console.error('Smoke setup failed:', err);
  process.exit(1);
});
