import type { PlaywrightTestConfig } from '@playwright/test';

const config: PlaywrightTestConfig = {
  webServer: {
    command: 'echo "reusing dev server on 5173"',
    port: 5173,
    reuseExistingServer: true,
  },
  testDir: 'tests',
  testMatch: /auth\.spec\.ts/,
};

export default config;
