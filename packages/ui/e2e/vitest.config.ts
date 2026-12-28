import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Interaction tests of a static Storybook build in Chromium, see README.md.
// Not a project of the root config: `yarn test` doesn't run them.
export default defineConfig({
  root: fileURLToPath(new URL('../../..', import.meta.url)),
  test: {
    name: 'e2e',
    include: ['packages/ui/e2e/**/*.e2e.ts'],
    environment: 'node',
    globalSetup: ['packages/ui/e2e/global-setup.ts'],
    // Every worker runs a Chromium of its own.
    maxWorkers: 2,
    testTimeout: 30_000,
    hookTimeout: 30_000,
    // As the actions of Playwright: a second isn't enough on a busy machine.
    expect: { poll: { timeout: 10_000 } },
  },
});
