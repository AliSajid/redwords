import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
  AWS_S3_BUCKET_NAME: { static: true },
  AWS_REDWORD_ROLE_ARN: { static: true },
  VERCEL_ENV: { schema: (input) => input ?? '' },
  TURSO_DB_URL: { schema: (input) => input ?? '' },
  TURSO_DB_TOKEN: { schema: (input) => input ?? '' },
  BETTER_AUTH_SECRET: { schema: (input) => input ?? '' },
  BETTER_AUTH_URL: { schema: (input) => input ?? '' },
  GITHUB_CLIENT_ID: { schema: (input) => input ?? '' },
  GITHUB_CLIENT_SECRET: { schema: (input) => input ?? '' },
  GOOGLE_CLIENT_ID: { schema: (input) => input ?? '' },
  GOOGLE_CLIENT_SECRET: { schema: (input) => input ?? '' },
});
