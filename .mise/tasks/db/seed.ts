import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';
import { eq } from 'drizzle-orm';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { admin } from 'better-auth/plugins/admin';
import { user, session, account, verification } from '../../../src/lib/server/db/schema.ts';

const dbUrl = process.env.TURSO_DB_URL;
const dbToken = process.env.TURSO_DB_TOKEN;
const secret = process.env.BETTER_AUTH_SECRET;
const baseURL = process.env.PUBLIC_BETTER_AUTH_URL ?? 'http://localhost:5173';

if (!dbUrl) {
  console.error('TURSO_DB_URL is not set. Run with `dotenv -e .env.development --`.');
  process.exit(1);
}
if (!secret) {
  console.error('BETTER_AUTH_SECRET is not set. Run with `dotenv -e .env.development --`.');
  process.exit(1);
}
if (!process.env.ADMIN_PASSWORD) {
  console.error(
    'ADMIN_PASSWORD is not set. Set a nonempty bootstrap password, e.g. `ADMIN_PASSWORD=... mise run db:seed`.',
  );
  process.exit(1);
}

const adminEmail = (process.env.ADMIN_EMAIL ?? 'admin@redwords.local').toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD!;
const adminName = process.env.ADMIN_NAME ?? 'Administrator';

const client = createClient({ url: dbUrl, authToken: dbToken });
const db = drizzle(client, { schema: { user, session, account, verification } });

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

async function main() {
  const existing = await db.select().from(user).where(eq(user.email, adminEmail));

  if (existing.length > 0) {
    const found = existing[0];
    if (found.role === 'admin') {
      console.log(`Admin already exists: ${found.email} (role: ${found.role}). Nothing to do.`);
      return;
    }
    console.error(`Refusing to promote existing non-admin account ${found.email} to admin.`);
    console.error(
      'A non-admin user already registered this email. Delete the account or choose a different ADMIN_EMAIL.',
    );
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
  console.log(`Login with: ${adminEmail}`);
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
