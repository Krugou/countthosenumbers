import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:5173/countthosenumbers/',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
    {
      name: 'small-phone',
      grep: /fits/,
      use: { ...devices['Pixel 7'], viewport: { width: 320, height: 568 } },
    },
    { name: 'phone-landscape', grep: /fits/, use: { ...devices['Pixel 7 landscape'] } },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173/countthosenumbers/',
    reuseExistingServer: true,
  },
});
