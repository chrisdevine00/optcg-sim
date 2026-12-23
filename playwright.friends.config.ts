import { defineConfig, devices } from '@playwright/test';

/**
 * The friends pages, on a build that has a friends server: `npm run test:e2e:friends`. Apart from
 * playwright.config.ts, whose build has none, as everybody else's. Its own port and its own folders
 * (all in `.cache/e2e-friends`), so the two can run side by side and neither touches `app/dist`.
 *
 * `pages`: the server is the test (app/e2e-friends/fake-server.ts). Its address is made up, and what the
 * page sends to it never leaves the browser. A project against a real `wrangler dev` (friend play's
 * Task 12) goes beside it, with its own `webServer` entries: that build needs another address, so
 * another folder and port.
 */
const PORT = Number(process.env.E2E_FRIENDS_PORT ?? 4183);
const DIST = '../.cache/e2e-friends/dist';

export default defineConfig({
  testDir: 'app/e2e-friends',
  outputDir: '.cache/e2e-friends/results',
  globalSetup: './app/e2e-friends/global-setup.ts',
  timeout: 60_000,
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    trace: 'retain-on-failure',
    actionTimeout: 10_000,
    serviceWorkers: 'block',
  },
  projects: [
    {
      name: 'pages',
      testMatch: /pages\.spec/,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 720 },
        baseURL: `http://localhost:${PORT}/optcg-sim/`,
      },
    },
  ],
  webServer: [
    {
      command: `npx vite build --outDir ${DIST} --emptyOutDir && npx tsx ../scripts/csp.ts ${DIST} && npx vite preview --outDir ${DIST} --port ${PORT} --strictPort`,
      cwd: 'app',
      env: { VITE_FRIENDS_URL: 'https://friends.test', PINNED_META: '1' },
      url: `http://localhost:${PORT}/optcg-sim/`,
      // Never another run's: what is tested is this build.
      reuseExistingServer: false,
      timeout: 180_000,
    },
  ],
});
