// @vitest-environment node
import { execFileSync } from 'child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
} from 'fs';
import { createRequire } from 'module';
import path from 'path';
import { Readable } from 'stream';
import * as esbuild from 'esbuild';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createFromNodeStream } from 'react-server-dom-webpack/client.node';
import { rollup } from 'rollup';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
// eslint-disable-next-line import/no-relative-packages -- the build of the package
import { createConfig } from '../../../rollup.config';
import { THEMES, createThemeCssVariables } from '../src/theme';

const packagePath = path.resolve(__dirname, '..');
const cachePath = path.join(packagePath, 'node_modules/.cache');
const entriesPath = path.join(__dirname, 'package-test');

let folder: string;
/** The elements of package-test/elements.tsx rendered on the server. */
let results: Record<string, { flight?: string; error?: string }>;
/** The same elements for a browser. */
let elements: Record<string, React.ReactElement>;
let ThemeProvider: React.FC<React.PropsWithChildren>;

/** Bundles code that uses the built package, as an app does. */
async function bundle(entry: string, conditions: string[]): Promise<string> {
  const outfile = path.join(folder, `${entry}.cjs`);
  const iconsPath = path.join(packagePath, 'src/icons');

  await esbuild.build({
    entryPoints: [path.join(entriesPath, `${entry}`)],
    outfile,
    bundle: true,
    format: 'cjs',
    platform: 'node',
    target: 'node20',
    jsx: 'automatic',
    conditions,
    // React stays outside: Node takes the one of its own conditions. As in a
    // bundler, a name it doesn't have is `undefined`.
    external: ['react', 'react-dom', 'react-server-dom-webpack'],
    loader: { '.css': 'empty' },
    logLevel: 'error',
    plugins: [
      {
        name: 'built-package',
        setup(build) {
          build.onResolve({ filter: /^@\/ui\/index$/ }, () => ({
            path: path.join(folder, 'dist/index.js'),
          }));
          build.onResolve({ filter: /^package:icons$/ }, ({ path: name }) => ({
            path: name,
            namespace: 'icons',
          }));
          build.onLoad({ filter: /.*/, namespace: 'icons' }, () => ({
            contents: readdirSync(iconsPath)
              .filter((icon) =>
                existsSync(path.join(iconsPath, icon, 'index.tsx')),
              )
              .map((icon) => `export * from './${icon}/index.js';`)
              .join('\n'),
            resolveDir: path.join(folder, 'dist/icons'),
          }));
        },
      },
    ],
  });

  return outfile;
}

/** The packages an app loads with these modules of the built package. */
async function listPackages(modules: string[]): Promise<string[]> {
  const { metafile } = await esbuild.build({
    stdin: {
      contents: modules
        .map((module) => `export * from './${module}/index.js';`)
        .join('\n'),
      resolveDir: path.join(folder, 'dist/components'),
    },
    bundle: true,
    format: 'esm',
    write: false,
    metafile: true,
    outdir: folder,
    packages: 'external',
    loader: { '.css': 'empty' },
    logLevel: 'error',
  });

  const packages = Object.values(metafile.outputs).flatMap(({ imports }) =>
    imports.map((imported) => imported.path),
  );

  return [...new Set(packages)].sort();
}

/** What the browser gets from the server, as HTML. */
const toHtml = async (flight: string): Promise<string> => {
  const element = await createFromNodeStream<React.ReactNode>(
    Readable.from([Buffer.from(flight)]),
    { moduleMap: {}, moduleLoading: null, serverModuleMap: null },
  );

  return renderToStaticMarkup(element);
};

/** Ids of `useId` differ, the rest of the HTML is the same. */
const withoutIds = (html: string): string => {
  const ids: string[] = [];

  return html.replace(/_[A-Za-z]+_[0-9a-z]+_/g, (id) => {
    if (!ids.includes(id)) {
      ids.push(id);
    }
    return `id${ids.indexOf(id)}`;
  });
};

const themeVariables = createThemeCssVariables(THEMES.standard.dark);
const withThemeValues = (html: string): string =>
  html.replace(
    /var\((--bothub-[a-z0-9-]+)\)/g,
    (variable, name: string) => themeVariables[name] ?? variable,
  );

beforeAll(async () => {
  mkdirSync(cachePath, { recursive: true });
  folder = mkdtempSync(path.join(cachePath, 'package-test-'));
  copyFileSync(
    path.join(packagePath, 'package.json'),
    path.join(folder, 'package.json'),
  );
  const [config] = createConfig({
    packageName: 'ui',
    distPath: path.join(folder, 'dist'),
  });
  const build = await rollup(config);
  await Promise.all(
    [config.output ?? []].flat().map((output) => build.write(output)),
  );
  await build.close();

  const [server, client] = await Promise.all([
    bundle('render.ts', ['react-server']),
    bundle('client.ts', []),
  ]);
  results = JSON.parse(
    execFileSync(process.execPath, ['--conditions', 'react-server', server], {
      encoding: 'utf8',
      maxBuffer: 2 ** 28,
    }),
  );
  ({ elements, ThemeProvider } = createRequire(import.meta.url)(client));
}, 180_000);

afterAll(() => {
  if (folder) {
    rmSync(folder, { recursive: true, force: true });
  }
});

describe('server components', () => {
  test('every icon and static component renders there', () => {
    const names = Object.keys(results);
    const icons = names.filter((name) => name.startsWith('icon: '));

    expect(icons.length).toBeGreaterThan(400);
    expect(names).toEqual(Object.keys(elements));
    expect(
      Object.entries(results).flatMap(([name, { error }]) =>
        error === undefined ? [] : [`${name}: ${error}`],
      ),
    ).toEqual([]);
  });

  test('with the HTML of the browser', async () => {
    const different = await Promise.all(
      Object.entries(results).map(async ([name, { flight }]) => {
        const html = await toHtml(flight ?? 'null');
        const clientHtml = renderToStaticMarkup(
          <ThemeProvider>{elements[name]}</ThemeProvider>,
        ).replace(/<style[^]*?<\/style>/g, '');

        return withoutIds(withThemeValues(html)) ===
          withoutIds(withThemeValues(clientHtml))
          ? []
          : [{ name, html, clientHtml }];
      }),
    );

    expect(different.flat()).toEqual([]);
  });

  test('colors of the theme are its CSS variables', async () => {
    expect(await toHtml(results.Logo.flight!)).toContain(
      'fill="var(--bothub-tokens-logo-bot)"',
    );
    expect(await toHtml(results.Badge.flight!)).not.toContain('undefined');
  });
});

describe('the start code of a page', () => {
  // The header is on every page of a site and the rest opens over any of
  // them: they are animated by CSS (useMountTransition).
  test('react-spring comes only with the components that animate with it', async () => {
    expect(
      await listPackages([
        'header',
        'lang-switcher',
        'select-field',
        'tooltip',
        'modal',
        'backdrop',
        'notification',
        'scrollbar',
      ]),
    ).not.toContain('@react-spring/web');
    expect(await listPackages(['menu-dropdown'])).toContain(
      '@react-spring/web',
    );
  });
});
