import { defineConfig } from '@playwright/test';

// Uses the installed Edge, so no browser download is needed.
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30_000,
  use: { baseURL: 'http://localhost:4321', channel: 'msedge', viewport: { width: 1440, height: 900 } },
  webServer: { command: 'npm run build && npx astro preview --port 4321', url: 'http://localhost:4321', reuseExistingServer: false, timeout: 180_000 },
});
