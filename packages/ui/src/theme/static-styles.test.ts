// @vitest-environment node
import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { describe, expect, test } from 'vitest';
import { standardDark } from './themes';
import { createThemeCssVariables, themeVariableName } from './vars';
import { staticStyleThemePaths } from './static-styles';

const srcPath = join(__dirname, '..');

const listFiles = (folder: string, pattern: RegExp): string[] =>
  readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = join(folder, entry.name);
    if (entry.isDirectory()) {
      return listFiles(entryPath, pattern);
    }
    return pattern.test(entry.name) ? [entryPath] : [];
  });

// `bh.$colors-gray-scale-gray2` and `var(--bothub-colors-gray-scale-gray2)`
// in the SCSS modules → `--bothub-colors-gray-scale-gray2`.
const readThemeVariables = (source: string): string[] => [
  ...[
    ...source.matchAll(/\bbh\.\$((?:colors|default-colors|tokens)-[\w-]+)/g),
  ].map(([, name]) => `--bothub-${name}`),
  ...[
    ...source.matchAll(
      /var\((--bothub-(?:colors|default-colors|tokens)-[\w-]+)/g,
    ),
  ].map(([, name]) => name),
];

describe('static style theme variables', () => {
  test('the root provider sets every variable the SCSS modules read', () => {
    const used = new Set(
      listFiles(srcPath, /\.module\.scss$/).flatMap((file) =>
        readThemeVariables(readFileSync(file, 'utf8')),
      ),
    );

    expect(used.size).toBeGreaterThan(5);
    expect([...used].sort()).toEqual(
      staticStyleThemePaths.map(themeVariableName).sort(),
    );
  });

  test('it sets every variable the components read in JS (the fill of an icon)', () => {
    const used = new Set(
      listFiles(join(srcPath, 'components'), /(?<!\.test|\.stories)\.tsx?$/)
        .flatMap((file) => [
          ...readFileSync(file, 'utf8').matchAll(
            /themeVariableName\(\s*'([^']+)'/g,
          ),
        ])
        .map(([, path]) => path),
    );

    expect(used.size).toBeGreaterThan(1);
    expect(
      [...used].filter((path) => !staticStyleThemePaths.includes(path)),
    ).toEqual([]);
  });

  test('every listed path is a theme variable', () => {
    const variables = createThemeCssVariables(standardDark);
    staticStyleThemePaths.forEach((path) => {
      expect(variables[themeVariableName(path)], path).toBeDefined();
    });
  });
});
