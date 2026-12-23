import { createClient } from '@libsql/client';

const dbUrl = process.env.TURSO_DB_URL;
const dbToken = process.env.TURSO_DB_TOKEN;

if (!dbUrl) {
  console.error('TURSO_DB_URL is not set. Run with `dotenv -e .env.development --`.');
  process.exit(1);
}

const client = createClient({ url: dbUrl, authToken: dbToken });

const statements = [
  `CREATE TABLE IF NOT EXISTS \`user\` (
    \`id\` text PRIMARY KEY NOT NULL,
    \`name\` text NOT NULL,
    \`email\` text NOT NULL,
    \`email_verified\` integer DEFAULT false NOT NULL,
    \`image\` text,
    \`role\` text DEFAULT 'user' NOT NULL,
    \`banned\` integer DEFAULT false NOT NULL,
    \`ban_reason\` text,
    \`ban_expires\` integer,
    \`created_at\` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
    \`updated_at\` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS \`user_email_unique\` ON \`user\` (\`email\`)`,
  `CREATE TABLE IF NOT EXISTS \`session\` (
    \`id\` text PRIMARY KEY NOT NULL,
    \`expires_at\` integer NOT NULL,
    \`token\` text NOT NULL,
    \`created_at\` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
    \`updated_at\` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
    \`ip_address\` text,
    \`user_agent\` text,
    \`impersonated_by\` text,
    \`user_id\` text NOT NULL,
    FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON UPDATE no action ON DELETE cascade
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS \`session_token_unique\` ON \`session\` (\`token\`)`,
  `CREATE INDEX IF NOT EXISTS \`session_userId_idx\` ON \`session\` (\`user_id\`)`,
  `CREATE TABLE IF NOT EXISTS \`account\` (
    \`id\` text PRIMARY KEY NOT NULL,
    \`account_id\` text NOT NULL,
    \`provider_id\` text NOT NULL,
    \`user_id\` text NOT NULL,
    \`access_token\` text,
    \`refresh_token\` text,
    \`id_token\` text,
    \`access_token_expires_at\` integer,
    \`refresh_token_expires_at\` integer,
    \`scope\` text,
    \`password\` text,
    \`created_at\` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
    \`updated_at\` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
    FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON UPDATE no action ON DELETE cascade
  )`,
  `CREATE INDEX IF NOT EXISTS \`account_userId_idx\` ON \`account\` (\`user_id\`)`,
  `CREATE TABLE IF NOT EXISTS \`verification\` (
    \`id\` text PRIMARY KEY NOT NULL,
    \`identifier\` text NOT NULL,
    \`value\` text NOT NULL,
    \`expires_at\` integer NOT NULL,
    \`created_at\` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
    \`updated_at\` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS \`verification_identifier_idx\` ON \`verification\` (\`identifier\`)`,
];

async function main() {
  for (const stmt of statements) {
    await client.execute(stmt);
  }

  const tables = await client.execute(
    "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name",
  );
  console.log('TABLES:', tables.rows.map((r) => r.name).join(', '));

  const userCols = await client.execute('PRAGMA table_info(user)');
  console.log('USER COLS:', userCols.columns.map((c) => c.name).join(', '));

  console.log('Auth tables created/verified.');
}

main().catch((err) => {
  console.error('Failed:', err.message);
  process.exit(1);
});
