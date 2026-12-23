import type { PlaywrightTestConfig } from '@playwright/test';

const config: PlaywrightTestConfig = {
  webServer: {
    command: 'node --experimental-strip-types scripts/smoke-setup.ts && pnpm exec vite --port 5173',
    port: 5173,
    reuseExistingServer: !process.env.CI,
    env: {
      TURSO_DB_URL: 'file:./redwords.smoke.db',
      TURSO_DB_TOKEN: 'smoke',
      BETTER_AUTH_SECRET: 'smoke-test-secret',
      BETTER_AUTH_URL: 'http://localhost:5173',
      PUBLIC_BETTER_AUTH_URL: 'http://localhost:5173',
      GITHUB_CLIENT_ID: 'smoke',
      GITHUB_CLIENT_SECRET: 'smoke',
      GOOGLE_CLIENT_ID: 'smoke',
      GOOGLE_CLIENT_SECRET: 'smoke',
    },
  },
  testDir: 'tests',
  testMatch: /auth\.spec\.ts/,
};

export default config;
