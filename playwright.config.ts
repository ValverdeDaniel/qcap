import { defineConfig } from '@playwright/test';

const port = 4321;

// Runs against the production build, served under the same /qcap path as GitHub
// Pages. Uses the locally installed Chrome, so no browser download is needed.
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${port}/qcap/`,
    channel: 'chrome',
  },
  webServer: {
    command: `npm run build && npm run preview -- --port ${port}`,
    url: `http://localhost:${port}/qcap/`,
    reuseExistingServer: false,
  },
});
