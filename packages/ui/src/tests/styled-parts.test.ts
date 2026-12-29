// @vitest-environment node
import { readdirSync, readFileSync } from 'fs';
import path from 'path';
import { describe, expect, test } from 'vitest';

const srcPath = path.resolve(__dirname, '..');

const listFiles = (folder: string): string[] =>
  readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(folder, entry.name);
    if (entry.isDirectory()) {
      return /^(stories|tests)$/.test(entry.name) ? [] : listFiles(entryPath);
    }
    return /(?<!\.test|\.stories|\.d)\.tsx?$/.test(entry.name)
      ? [entryPath]
      : [];
  });

// The styled parts (`MessageTag`, `${ButtonText}`) are kept for the apps and
// leave with styled-components. The package itself renders plain elements
// with the classes of its SCSS modules, so that nothing depends on them.
describe('styled parts', () => {
  const files = listFiles(path.join(srcPath, 'components'));
  const isStyledFile = (file: string) =>
    /[\\/]styled\.tsx?$/.test(file) ||
    file.endsWith(path.join('sidebar', 'buttons', 'index.tsx'));
  const parts = new Set(
    files
      .filter(isStyledFile)
      .flatMap((file) =>
        [
          ...readFileSync(file, 'utf8').matchAll(
            /export const (\w+) = styled/g,
          ),
        ].map(([, name]) => name),
      ),
  );

  test('no component of the package renders one', () => {
    const used = files
      .filter((file) => !isStyledFile(file))
      .flatMap((file) =>
        [
          ...readFileSync(file, 'utf8').matchAll(
            /import (?!type\b)[^;'"]*?\{([^}]*)\}\s*from/g,
          ),
        ]
          .flatMap(([, names]) => names.split(','))
          .map((name) => name.trim().split(/\s+as\s+/)[0])
          .filter((name) => parts.has(name))
          .map((name) => `${path.relative(srcPath, file)}: ${name}`),
      );

    expect(parts.size).toBeGreaterThan(300);
    expect(used).toEqual([]);
  });
});
