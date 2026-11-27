
import { defineConfig, devices } from '@playwright/test';
import { baseURL } from './utils/env';

export default defineConfig({
  testDir: './tests',

  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : 2,

  reporter: [
    [
      'html',
      {
        outputFolder: process.env.PW_REPORT_DIR || 'playwright-report',
        open: 'never',
      },
    ],
  ],

  timeout: 30_000,

  expect: {
    timeout: 5_000,
  },

  use: {
    baseURL,
    testIdAttribute: 'data-test',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    // Existing cross-browser projects
    {
      name: 'chromium',
      testIgnore: '**/responsive/**',
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: {
          args: ['--disable-quic'],
        },
      },
    },
    {
      name: 'firefox',
      testIgnore: '**/responsive/**',
      use: {
        ...devices['Desktop Firefox'],
      },
    },
    {
      name: 'webkit',
      testIgnore: '**/responsive/**',
      use: {
        ...devices['Desktop Safari'],
      },
    },

    // Responsive testing projects
    {
      name: 'responsive-desktop',
      testMatch: '**/responsive/**/*.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
        viewport: {
          width: 1920,
          height: 1080,
        },
        launchOptions: {
          args: ['--disable-quic'],
        },
      },
    },
    {
      name: 'responsive-tablet',
      testMatch: '**/responsive/**/*.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
        viewport: {
          width: 768,
          height: 1024,
        },
        isMobile: true,
        hasTouch: true,
        launchOptions: {
          args: ['--disable-quic'],
        },
      },
    },
    {
      name: 'responsive-mobile',
      testMatch: '**/responsive/**/*.spec.ts',
      use: {
        ...devices['Desktop Chrome'],
        viewport: {
          width: 390,
          height: 844,
        },
        isMobile: true,
        hasTouch: true,
        launchOptions: {
          args: ['--disable-quic'],
        },
      },
    },
  ],
});
