import { defineConfig, devices } from '@playwright/test'

// End-to-end checks of the production build (D-020). Locally, CHROME_PATH
// points at the Chrome for Testing build used for every measurement (AUDIT);
// in CI the runner's installed Chrome is used, so nothing is downloaded.

const port = Number(process.env.PORT ?? 3100)
const executablePath = process.env.CHROME_PATH

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: `http://localhost:${port}`,
    ...(executablePath ? { launchOptions: { executablePath } } : { channel: 'chrome' }),
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    {
      name: 'mobile',
      testIgnore: /routing\.spec/,
      use: { ...devices['Pixel 7'], ...(executablePath ? {} : { channel: 'chrome' }) },
    },
  ],
  webServer: {
    command: `npm run start -- -p ${port}`,
    url: `http://localhost:${port}/robots.txt`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
})
