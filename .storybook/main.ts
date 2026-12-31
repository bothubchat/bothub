// This file has been automatically migrated to valid ESM format by Storybook.
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import type { StorybookConfig } from '@storybook/react-vite';
import { mergeConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import {
  createViteCssOptions,
  scssBundle,
} from '../packages/ui/build/scss.ts';
import { roundSvgPaths } from '../packages/ui/build/round-paths.ts';

const require = createRequire(import.meta.url);

function getAbsolutePath(value: string): any {
  return dirname(require.resolve(join(value, 'package.json')));
}

export const config: StorybookConfig = {
  stories: ['../packages/**/*.stories.@(js|jsx|ts|tsx)'],

  addons: [
    getAbsolutePath('@storybook/addon-docs'),
    getAbsolutePath('@storybook/addon-links'),
  ],

  framework: { name: getAbsolutePath('@storybook/react-vite'), options: {} },
  async viteFinal(baseConfig) {
    const srcPath = fileURLToPath(new URL('../packages/ui/src', import.meta.url));

    return mergeConfig(baseConfig, {
      // The class names and the scale of the package build.
      css: createViteCssOptions(srcPath),
      // The package's SCSS as its build styles it: one stylesheet in the order
      // of styles/css-modules.ts (imported by preview.ts), class names only
      // in the modules. And its icons with the paths the build rounds.
      plugins: [scssBundle(srcPath), roundSvgPaths(srcPath)],
      resolve: {
        alias: {
          '@/ui': srcPath,
        },
      },
    });
  },
};

export default config;
