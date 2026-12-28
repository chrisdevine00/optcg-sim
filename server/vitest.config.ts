import { cloudflareTest } from '@cloudflare/vitest-plugin';
import { defineConfig } from 'vitest/config';

// The server suite runs inside the Workers runtime (workerd), against wrangler.jsonc. The root
// suite leaves `server/` out (vitest.config.ts at the repository root); `npm run test:server` runs
// this one.
export default defineConfig({
  plugins: [
    cloudflareTest({
      wrangler: { configPath: './wrangler.jsonc' },
      miniflare: { bindings: { GROUP_SECRET: 'test-group-secret' } },
    }),
  ],
  test: {
    include: ['test/**/*.test.ts'],
    setupFiles: ['test/support/setup.ts'],
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
