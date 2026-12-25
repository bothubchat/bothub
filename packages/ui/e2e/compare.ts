// Compares the checkpoints of two runs of the e2e tests (E2E_CAPTURE_DIR):
// the screenshots pixel by pixel, the computed styles property by property.
//
// npx tsx packages/ui/e2e/compare.ts <before> <after> <out> [--noise=<before2>]
//
// `--noise`: a second run of the first build. A pixel or a property that
// differs between its two runs is noise; a checkpoint with other differences
// is a real one.
//
// Writes a diff image of every screenshot that differs and `_result.json`.
// Exits with 1 when there are real differences.
import fs from 'node:fs';
import path from 'node:path';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

/** The styles of a checkpoint: `<element path>` → property → value. */
type Styles = Record<string, Record<string, string>>;

interface StyleDifference {
  element: string;
  property: string;
  before: string | undefined;
  after: string | undefined;
}

interface Difference {
  name: string;
  /** Differing pixels, or both sizes when they differ. */
  pixels: number | string;
  styles: StyleDifference[];
}

const args = process.argv.slice(2);
const [before, after, out] = args.filter((arg) => !arg.startsWith('--'));
const noiseDirectory = args
  .find((arg) => arg.startsWith('--noise='))
  ?.slice('--noise='.length);
if (!before || !after || !out) {
  console.error(
    'usage: npx tsx packages/ui/e2e/compare.ts <before> <after> <out> [--noise=<before2>]',
  );
  process.exit(1);
}
fs.mkdirSync(out, { recursive: true });

const readPng = (directory: string, name: string): PNG =>
  PNG.sync.read(fs.readFileSync(path.join(directory, `${name}.png`)));

const comparePixels = (
  a: PNG,
  b: PNG,
): { pixels: number | string; diff?: PNG } => {
  if (a.width !== b.width || a.height !== b.height) {
    return { pixels: `${a.width}x${a.height} → ${b.width}x${b.height}` };
  }
  const diff = new PNG({ width: a.width, height: a.height });
  const pixels = pixelmatch(a.data, b.data, diff.data, a.width, a.height, {
    threshold: 0,
    includeAA: true,
  });
  return { pixels, diff };
};

const readStyles = (directory: string, name: string): Styles =>
  JSON.parse(fs.readFileSync(path.join(directory, `${name}.json`), 'utf8'));

const compareStyles = (a: Styles, b: Styles): StyleDifference[] =>
  [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap((element) => {
    if (!a[element] || !b[element]) {
      // An element or a pseudo-element of one build only.
      return [
        {
          element,
          property: '(element)',
          before: a[element] && 'present',
          after: b[element] && 'present',
        },
      ];
    }
    return [
      ...new Set([...Object.keys(a[element]), ...Object.keys(b[element])]),
    ]
      .filter((property) => a[element][property] !== b[element][property])
      .map((property) => ({
        element,
        property,
        before: a[element][property],
        after: b[element][property],
      }));
  });

const listNames = (directory: string): string[] =>
  fs
    .readdirSync(directory)
    .filter((file) => file.endsWith('.png'))
    .map((file) => path.basename(file, '.png'))
    .sort();

const beforeNames = listNames(before);
const afterNames = new Set(listNames(after));
const names = beforeNames.filter((name) => afterNames.has(name));

const result = {
  compared: names.length,
  identical: 0,
  noise: [] as Difference[],
  different: [] as Difference[],
  onlyBefore: beforeNames.filter((name) => !afterNames.has(name)),
  onlyAfter: [...afterNames].filter((name) => !beforeNames.includes(name)),
};

names.forEach((name) => {
  const beforePng = readPng(before, name);
  const { pixels, diff } = comparePixels(beforePng, readPng(after, name));
  const beforeStyles = readStyles(before, name);
  const styles = compareStyles(beforeStyles, readStyles(after, name));
  if (pixels === 0 && styles.length === 0) {
    result.identical += 1;
    return;
  }

  if (diff && pixels !== 0) {
    fs.writeFileSync(path.join(out, `${name}.png`), PNG.sync.write(diff));
  }

  const inNoise =
    noiseDirectory !== undefined &&
    fs.existsSync(path.join(noiseDirectory, `${name}.png`));
  const noisePixels = inNoise
    ? comparePixels(beforePng, readPng(noiseDirectory, name)).pixels
    : 0;
  const noiseStyles = new Set(
    inNoise
      ? compareStyles(beforeStyles, readStyles(noiseDirectory, name)).map(
          ({ element, property }) => `${element}|${property}`,
        )
      : [],
  );
  const isNoise =
    (pixels === 0 || noisePixels !== 0) &&
    styles.every(({ element, property }) =>
      noiseStyles.has(`${element}|${property}`),
    );
  (isNoise ? result.noise : result.different).push({ name, pixels, styles });
});

fs.writeFileSync(
  path.join(out, '_result.json'),
  JSON.stringify(result, null, 2),
);

console.log(
  [
    `compared ${result.compared}`,
    `identical ${result.identical}`,
    `noise ${result.noise.length}`,
    `different ${result.different.length} (${
      result.different.filter(({ pixels }) => pixels !== 0).length
    } on screen)`,
    `only before ${result.onlyBefore.length}`,
    `only after ${result.onlyAfter.length}`,
  ].join(', '),
);
const shownStyles = 5;
[
  ['noise', result.noise] as const,
  ['different', result.different] as const,
].forEach(([label, differences]) =>
  differences.forEach(({ name, pixels, styles }) => {
    console.log(
      `\n${label}: ${name}, pixels ${pixels}, styles ${styles.length}`,
    );
    styles
      .slice(0, shownStyles)
      .forEach((style) =>
        console.log(
          `  ${style.element} { ${style.property}: ${style.before} → ${style.after} }`,
        ),
      );
    if (styles.length > shownStyles) {
      console.log(`  … ${styles.length - shownStyles} more in _result.json`);
    }
  }),
);
// A checkpoint missing after a failed test is a difference too, and so is an
// empty folder. More of them in the second build is not: its own tests.
process.exitCode =
  result.different.length > 0 ||
  result.onlyBefore.length > 0 ||
  result.compared === 0
    ? 1
    : 0;
