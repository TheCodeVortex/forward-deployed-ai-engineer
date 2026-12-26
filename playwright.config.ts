/**
 * Browser tests (tests/e2e) against the built site, served by `astro preview`.
 * Run `npm run build` first. `npm run test:e2e` starts the preview server, or reuses
 * one already running on port 4321.
 *
 * Only Chromium is installed (Mermaid needs it at build time), so the suite runs there,
 * at a desktop and a phone viewport. Add Firefox or WebKit projects after
 * `npx playwright install firefox webkit`.
 */
import { defineConfig, devices } from '@playwright/test';

const PORT = 4321;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 1000 } },
    },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `npx astro preview --port ${PORT}`,
    url: `http://localhost:${PORT}/`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
