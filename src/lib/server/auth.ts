import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { sveltekitCookies } from 'better-auth/svelte-kit';
import { admin } from 'better-auth/plugins/admin';
import { getRequestEvent } from '$app/server';
import { db } from '#lib/utils/DrizzleClient.ts';
import { schema } from '#lib/server/db/relations.ts';

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'sqlite',
    schema,
  }),
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    },
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
  plugins: [admin(), sveltekitCookies(() => getRequestEvent())],
});

export type AuthSession = NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>['session'];
export type AuthUser = NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>['user'];
