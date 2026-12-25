import path from 'path';
import { defineProject } from 'vitest/config';
import { createViteCssOptions } from './build/scss';

const srcPath = path.resolve(__dirname, './src');

export default defineProject({
  resolve: { alias: { '@/ui': srcPath } },
  // The class names and the scale of the package build.
  css: createViteCssOptions(srcPath),
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/tests.setup.ts'],
    // SCSS modules are compiled: tests see the real class names and styles
    // (`scoped` keeps the names of `css.modules`, else Vitest replaces them).
    css: {
      include: [/\.module\.scss$/],
      modules: { classNameStrategy: 'scoped' },
    },
  },
});
