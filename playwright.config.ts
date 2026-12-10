import { defineConfig, devices } from '@playwright/test'

const port = 4173
const demoRecipient = process.env.TEST_DEMO_WHATSAPP_NUMBER ?? '08000000000'

export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.ts',
  fullyParallel: true,
  workers: 2,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:' + port,
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ? {
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
    } : {},
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 1000 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'], defaultBrowserType: 'chromium' } },
  ],
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --strictPort --port ' + port,
    url: 'http://127.0.0.1:' + port,
    reuseExistingServer: false,
    env: { VITE_DEMO_WHATSAPP_NUMBER: demoRecipient },
  },
})
