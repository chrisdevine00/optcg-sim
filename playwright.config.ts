import { defineConfig, devices } from '@playwright/test';

// Several working copies can run e2e on one machine: E2E_PORT keeps each on its own preview server,
// so a run never reuses another copy's build (review M4a, "test-setup trap").
const PORT = Number(process.env.E2E_PORT ?? 4173);

/** `more`: the player's settings, stored before the page loads. */
const stored = (more: Record<string, string> = {}) => ({
  cookies: [],
  origins: [
    {
      origin: `http://localhost:${PORT}`,
      // Games go straight to the board (the versus intro, slice 16, is three seconds a game);
      // slice16-versus.spec.ts clears this and tests the intro itself.
      // And with the side panel: playmat mode is on for a player who never set it, and the specs of
      // the mat turn it on themselves (playmat-default.spec.ts has the default).
      localStorage: Object.entries({
        'optcg.intro.v1': 'off',
        'optcg.playmat.v1': 'off',
        // A new game has the seeded coin of before the dice: the tests know what their seeds deal.
        // dice.spec.ts rolls.
        'optcg.dice.v1': 'off',
        ...more,
      }).map(([name, value]) => ({ name, value })),
    },
  ],
});

export default defineConfig({
  testDir: 'app/e2e',
  // The planted games and the 300-decision fixture of the M8 review specs (app/e2e/global-setup.ts).
  globalSetup: './app/e2e/global-setup.ts',
  timeout: 120_000,
  fullyParallel: false,
  // M10: pixel baselines are per project and live beside the visual specs (WP8, nightly only: VISUAL=1);
  // the frame and Lighthouse measurements are PERF=1 (WP0, WP3). Each spec skips itself on its switch.
  snapshotPathTemplate: '{testDir}/__visual__/{projectName}/{arg}{ext}',
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.002, animations: 'disabled', caret: 'hide' } },
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${PORT}/optcg-sim/`,
    trace: 'retain-on-failure',
    // Image requests must reach page.route; the image service worker is unit-tested separately.
    serviceWorkers: 'block',
    storageState: stored(),
  },
  projects: [
    {
      name: '720p',
      testIgnore: /ipad-smoke/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 720 } },
    },
    {
      name: '1080p',
      testIgnore: /ipad-smoke/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1920, height: 1080 } },
    },
    // The keyboard and focus specs once more, on the mat (playmat mode has no side panel): what they
    // promise a keyboard player holds in both layouts.
    {
      name: 'mat-keys',
      testMatch: /\/(keyboard|a11y-focus)\.spec\.ts$/,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 720 },
        storageState: stored({ 'optcg.playmat.v1': 'on' }),
      },
    },
    // Safari's engine on an 11-inch iPad, both ways up (2026-12-07): IPAD=1 only (the nightly
    // installs WebKit; per push runs Chromium alone).
    {
      name: 'ipad-landscape',
      testMatch: /ipad-smoke/,
      use: { ...devices['iPad Pro 11 landscape'] },
    },
    // Portrait as a 13-inch iPad (1032 wide, over the board's floor). The 834 px iPad's fit (the
    // viewport meta changed after load) is not applied by Playwright's WebKit; real Safari applies
    // it (checked in the iOS Simulator) and Chromium's mobile emulation tests it per push
    // (tablet-portrait.spec.ts).
    {
      name: 'ipad-portrait',
      testMatch: /ipad-smoke/,
      use: { ...devices['iPad Pro 11'], viewport: { width: 1032, height: 1376 } },
    },
  ],
  webServer: {
    // PINNED_META: the e2e build uses the pinned meta lists (app/vite.config.ts).
    command: `PINNED_META=1 npm run build -w @optcg/app && cd app && npx vite preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}/optcg-sim/`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
