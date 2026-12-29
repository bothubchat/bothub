// @vitest-environment node
import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { describe, expect, test } from 'vitest';
import { THEMES, standardDark } from './themes';
import { createThemeCssVariables, themeVariableName } from './vars';

const srcPath = join(__dirname, '..');

const listFiles = (folder: string, pattern: RegExp): string[] =>
  readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = join(folder, entry.name);
    if (entry.isDirectory()) {
      return listFiles(entryPath, pattern);
    }
    return pattern.test(entry.name) ? [entryPath] : [];
  });

const read = (files: string[], pattern: RegExp) =>
  files.flatMap((file) =>
    [...readFileSync(file, 'utf8').matchAll(pattern)].map(([, name]) => name),
  );

const variables = createThemeCssVariables(standardDark);

// The root ThemeProvider sets every variable of `createThemeCssVariables`. A
// misspelled `bh.$…` doesn't compile, a name written out isn't checked.
describe('theme variables the static styles read', () => {
  test('a name written out in SCSS is a theme variable', () => {
    const names = read(
      listFiles(srcPath, /\.scss$/),
      /var\((--bothub-(?:colors|default-colors|tokens)-[\w-]+)/g,
    );

    expect(names.length).toBeGreaterThan(100);
    expect(names.filter((name) => !(name in variables))).toEqual([]);
  });

  test('so is a path the components read in JS (the fill of an icon)', () => {
    const paths = read(
      listFiles(join(srcPath, 'components'), /(?<!\.test|\.stories)\.tsx?$/),
      /themeVariableName\(\s*'([^']+)'/g,
    );

    expect(paths.length).toBeGreaterThan(1);
    expect(
      paths.filter((path) => !(themeVariableName(path) in variables)),
    ).toEqual([]);
  });

  test('every theme sets the same variables', () => {
    const names = Object.keys(variables).sort();

    Object.entries(THEMES).forEach(([scheme, { dark, light }]) =>
      [dark, light].forEach((theme) =>
        expect(
          Object.keys(createThemeCssVariables(theme)).sort(),
          `${scheme} ${theme.mode}`,
        ).toEqual(names),
      ),
    );
  });
});
