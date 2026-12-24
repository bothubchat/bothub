// @vitest-environment node
import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { describe, expect, test } from 'vitest';
import { standardDark } from './themes';
import { createThemeCssVariables, themeVariableName } from './vars';
import { staticStyleThemePaths } from './static-styles';

const srcPath = join(__dirname, '..');

const listModules = (folder: string): string[] =>
  readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = join(folder, entry.name);
    if (entry.isDirectory()) {
      return listModules(entryPath);
    }
    return entry.name.endsWith('.module.scss') ? [entryPath] : [];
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
      listModules(srcPath).flatMap((file) =>
        readThemeVariables(readFileSync(file, 'utf8')),
      ),
    );

    expect(used.size).toBeGreaterThan(5);
    expect([...used].sort()).toEqual(
      staticStyleThemePaths.map(themeVariableName).sort(),
    );
  });

  test('every listed path is a theme variable', () => {
    const variables = createThemeCssVariables(standardDark);
    staticStyleThemePaths.forEach((path) => {
      expect(variables[themeVariableName(path)], path).toBeDefined();
    });
  });
});
