// @vitest-environment node
import { mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import path from 'path';
import { pathToFileURL } from 'url';
import postcss from 'postcss';
import * as sass from 'sass';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import postcssScale from './postcss-scale';
import { scaleValue } from './styles/scale/static';

const source = '.root { padding: 14px 1px; background: url(a.png) 4px 4px; }';

const run = async (
  from: string,
  options?: Parameters<typeof postcssScale>[0],
) => (await postcss([postcssScale(options)]).process(source, { from })).css;

describe('postcss-scale, the PostCSS plugin for apps', () => {
  test('scales the SCSS of the app like the package its own', async () => {
    const css = await run('/app/src/page/styles.module.scss');

    expect(css).toContain(`padding: ${scaleValue('padding', '14px 1px')};`);
    expect(css).toContain('background: url(a.png) 4px 4px;');
  });

  test('knows compiled SCSS by the names Turbopack gives it', async () => {
    const files = [
      '/app/src/styles.module.scss.module.css',
      '/app/src/global.scss.css',
    ];

    await Promise.all(
      files.map(async (file) =>
        expect(await run(file), file).toContain('calc('),
      ),
    );
  });

  test('leaves plain CSS and dependencies alone', async () => {
    const files = [
      '/app/src/global.css',
      // Scaled by the build of the package: once more would square the scale.
      '/app/node_modules/@bothub-chat/ui/dist/styles.css',
      '/app/node_modules/other/index.scss',
      'C:\\app\\node_modules\\other\\index.scss',
    ];

    await Promise.all(
      files.map(async (file) => expect(await run(file), file).toBe(source)),
    );
  });

  test('`include` replaces the default', async () => {
    const include = (file: string) => file.endsWith('global.css');

    expect(await run('/app/src/global.css', { include })).toContain('calc(');
    expect(await run('/app/src/a.scss', { include })).toBe(source);
  });

  test('`variant` leaves out the smallest font size', async () => {
    const css = await run('/app/src/a.scss', { variant: 'dashboard' });

    expect(css).toContain('padding: calc(var(--bothub-scale, 1) * 14px) 1px;');
    expect(css).not.toContain('--bothub-ui-font-size-min');
  });

  test('is a plugin and takes no options, as Next.js loads it', async () => {
    expect(postcssScale.postcss).toBe(true);
    const { css } = await postcss([postcssScale]).process(source, {
      from: '/app/src/a.scss',
    });
    expect(css).toContain('calc(');
  });
});

describe('the partials in an app', () => {
  // The app has no `@/ui` alias: the partials have to work without it.
  const partials = pathToFileURL(
    path.join(__dirname, 'styles/scss/_index.scss'),
  ).href;
  let folder: string;

  beforeAll(() => {
    folder = mkdtempSync(path.join(tmpdir(), 'bothub-app-scss-'));
  });

  afterAll(() => {
    rmSync(folder, { recursive: true });
  });

  const compile = (scss: string) => {
    const file = path.join(folder, 'styles.scss');
    writeFileSync(file, scss);
    return sass.compile(file, {
      importers: [
        {
          findFileUrl: (url) =>
            url === '@bothub-chat/ui/scss' ? new URL(partials) : null,
        },
      ],
    }).css;
  };

  test('give colors, media queries, typography and the scrollbar', () => {
    const css = compile(`
      @use '@bothub-chat/ui/scss' as bh;
      .root {
        color: bh.$tokens-interface-text;
        z-index: bh.$z-index-modal;
        @include bh.typography('h1');
        @include bh.scrollbar;
        @include bh.dashboard-mobile { padding: 4px; }
      }
    `);

    expect(css).toContain('color: var(--bothub-tokens-interface-text);');
    expect(css).toContain('z-index: 7;');
    expect(css).toContain('font-size: 46px;');
    expect(css).toContain('.root::-webkit-scrollbar-thumb {');
    expect(css).toMatch(/@media \(max-width: 600px\) \{\s*\.root \{\s*padding/);
  });

  test('a misspelled color is an error', () => {
    expect(() =>
      compile(`
        @use '@bothub-chat/ui/scss' as bh;
        .root { color: bh.$tokens-interface-txt; }
      `),
    ).toThrow(/Undefined variable/);
  });
});
