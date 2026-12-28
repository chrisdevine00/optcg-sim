import { defineConfig, devices } from '@playwright/test';
import { SERVER_PORT } from './app/e2e-friends/ports.ts';

/**
 * The friends pages, on a build that has a friends server: `npm run test:e2e:friends`. Apart from
 * playwright.config.ts, whose build has none, as everybody else's. Its own port and its own folders
 * (all in `.cache/e2e-friends`), so the two can run side by side and neither touches `app/dist`.
 *
 * `pages`: the server is the test (app/e2e-friends/fake-server.ts). Its address is made up, and what the
 * page sends to it never leaves the browser.
 *
 * `real`: two players and the real server program, run here by `wrangler dev` (real-server.ts). That needs
 * no login and reaches nothing outside this machine. A build for http://localhost is a development one.
 */
const PORT = Number(process.env.E2E_FRIENDS_PORT ?? 4183);
const REAL_PORT = PORT + 1;

/** Builds the site with a friends server's address, and serves it. */
const site = (dist: string, port: number, mode: string, address: string) => ({
  command: `npx vite build --mode ${mode} --outDir ${dist} --emptyOutDir && npx tsx ../scripts/csp.ts ${dist} && npx vite preview --mode ${mode} --outDir ${dist} --port ${port} --strictPort`,
  cwd: 'app',
  env: { VITE_FRIENDS_URL: address, PINNED_META: '1' },
  url: `http://localhost:${port}/optcg-sim/`,
  // Never another run's: what is tested is this build.
  reuseExistingServer: false,
  timeout: 180_000,
});
const desktop = (port: number) => ({
  ...devices['Desktop Chrome'],
  viewport: { width: 1280, height: 720 },
  baseURL: `http://localhost:${port}/optcg-sim/`,
  // With the side panel; the tests of the mat turn it on themselves.
  storageState: {
    cookies: [],
    origins: [
      {
        origin: `http://localhost:${port}`,
        localStorage: [{ name: 'optcg.playmat.v1', value: 'off' }],
      },
    ],
  },
});

const projects = {
  pages: {
    name: 'pages',
    testMatch: /pages\.spec/,
    use: desktop(PORT),
    retries: process.env.CI ? 1 : 0,
  },
  // Never again: it would be another game, and what was wrong in the first would pass as flaky.
  real: { name: 'real', testMatch: /real\.spec/, use: desktop(REAL_PORT), retries: 0 },
};
const servers = {
  pages: [site('../.cache/e2e-friends/dist', PORT, 'production', 'https://friends.test')],
  real: [
    site(
      '../.cache/e2e-friends/real-dist',
      REAL_PORT,
      'development',
      `http://localhost:${SERVER_PORT}`,
    ),
    {
      command:
        'npm run gen:cards -w @optcg/server && node --import tsx app/e2e-friends/real-server.ts',
      url: `http://localhost:${SERVER_PORT}/`,
      reuseExistingServer: false,
      gracefulShutdown: { signal: 'SIGTERM' as const, timeout: 5_000 },
      timeout: 60_000,
    },
  ],
};
/** Only one of them, with only what it needs: CI runs `pages` per push, the nightly `real`. */
const only = process.env.E2E_FRIENDS as keyof typeof projects | undefined;
if (only && !(only in projects)) throw new Error(`E2E_FRIENDS is "${only}": pages or real`);

export default defineConfig({
  testDir: 'app/e2e-friends',
  // The nightly keeps test-results/: no other run deals the same game.
  outputDir: process.env.CI ? 'test-results/e2e-friends' : '.cache/e2e-friends/results',
  globalSetup: './app/e2e-friends/global-setup.ts',
  timeout: 60_000,
  fullyParallel: false,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    trace: 'retain-on-failure',
    actionTimeout: 10_000,
    serviceWorkers: 'block',
  },
  projects: only ? [projects[only]] : Object.values(projects),
  webServer: only ? servers[only] : Object.values(servers).flat(),
});
