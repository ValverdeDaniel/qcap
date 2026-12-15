import { defineConfig } from '@playwright/test';
import { deployment } from './site.config.mjs';

// Not Astro's default port, so the tests can run while `npm run dev` is open.
const port = 4330;

// The path the site is served under: "/" on the custom domain.
const base = deployment.base.endsWith('/') ? deployment.base : `${deployment.base}/`;

// Runs against the production build, served under the same path as the live
// site. Uses the locally installed Chrome, so no browser download is needed.
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${port}${base}`,
    channel: 'chrome',
  },
  webServer: {
    command: `npm run build && npm run preview -- --port ${port}`,
    url: `http://localhost:${port}${base}`,
    reuseExistingServer: false,
  },
});
