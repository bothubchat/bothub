// @vitest-environment node
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'fs';
import { tmpdir } from 'os';
import path from 'path';
import postcss from 'postcss';
import { describe, expect, test } from 'vitest';
import { typographyVariantStyles } from '../src/components/typography/variants';
import { bothubScale } from '../src/styles/scale/postcss';
import { scaleValue } from '../src/styles/scale/static';
import { createScopedName } from './class-names';
import { listBareModuleImports, orderCssModules } from './css-order';
import {
  findThemesWithOtherConstants,
  generateCssModulesIndex,
  generateModuleTypeFiles,
  generatePartials,
} from './generate-scss';
import { inlineAssets, toDataUri } from './postcss-assets';
import { compileScss, createViteCssOptions, scssBundle } from './scss';

const srcPath = path.resolve(__dirname, '../src');

const readDeclarations = (nodes: postcss.ChildNode[] = []) =>
  nodes
    .filter((node): node is postcss.Declaration => node.type === 'decl')
    .map(({ prop, value }) => [prop, value]);

// Some of the tests compile every module: a few seconds on a busy machine.
describe('scss build', { timeout: 30_000 }, () => {
  test('the generated files are up to date (yarn css:generate)', async () => {
    const files = [
      ...generatePartials(srcPath),
      ...(await generateModuleTypeFiles(srcPath)),
      generateCssModulesIndex(srcPath),
    ];

    expect(files.length).toBeGreaterThan(3);
    files.forEach(([filePath, content]) => {
      expect(readFileSync(filePath, 'utf8'), filePath).toBe(content);
    });
  });

  test('the CSS of a module comes after the modules it overrides', () => {
    const order = orderCssModules(srcPath);
    const position = (module: string) => order.indexOf(module);
    const module = (file: string) => path.join(srcPath, 'components', file);
    const before = (first: string, second: string) =>
      expect(position(module(first)), `${first} before ${second}`).toBeLessThan(
        position(module(second)),
      );

    // Every module once.
    expect(new Set(order).size).toBe(order.length);
    expect(order.length).toBeGreaterThan(40);
    // The bare imports of a module hold.
    const imports = listBareModuleImports(srcPath);
    expect(imports.length).toBeGreaterThan(20);
    imports.forEach(([first, second]) => {
      expect(
        position(first),
        `${path.relative(srcPath, first)} before ${path.relative(srcPath, second)}`,
      ).toBeLessThan(position(second));
    });
    // So do the imports of a component that renders another: Image over the
    // radius of Skeleton, AdaptiveButton over the padding of Button.
    before('skeleton/styles.module.scss', 'image/styles.module.scss');
    before('button/styles.module.scss', 'adaptive-button/styles.module.scss');
    before('typography/styles.module.scss', 'badge/styles.module.scss');
    // A relative import of a component (`../typography`) too.
    before(
      'typography/styles.module.scss',
      'scrollable-tabs/styles.module.scss',
    );
    // Divider colors its children (a Typography) with `& *`.
    before('typography/styles.module.scss', 'divider/styles.module.scss');
  });

  test('the CSS of the stories stays out of the package', () => {
    const story = path.join(srcPath, 'stories/static-css/page.module.scss');
    const componentStory = path.join(
      srcPath,
      'components/menu/stories/styles.module.scss',
    );
    const component = path.join(srcPath, 'components/menu/styles.module.scss');
    // They are there, so the checks below aren't empty.
    [story, componentStory, component].forEach((file) =>
      expect(existsSync(file), file).toBe(true),
    );

    // Not in styles/css-modules.ts, so not in the stylesheet of the package.
    const order = orderCssModules(srcPath);
    expect(order).toContain(component);
    expect(order.filter((file) => /[\\/]stories[\\/]/.test(file))).toEqual([]);

    // Storybook: Vite handles them itself, as CSS modules of their own.
    const { resolveId } = scssBundle(srcPath);
    const importer = path.join(srcPath, 'components/menu/index.tsx');
    expect(resolveId(component)).toMatch(/^\0/);
    expect(resolveId('./styles.module.scss', importer)).toMatch(/^\0/);
    expect(resolveId(story)).toBeNull();
    expect(resolveId('./stories/styles.module.scss', importer)).toBeNull();
  });

  test('the order follows relative bare imports and skips type imports', () => {
    const fixture = mkdtempSync(path.join(tmpdir(), 'bothub-css-order-'));
    const write = (file: string, content = '') => {
      mkdirSync(path.dirname(path.join(fixture, file)), { recursive: true });
      writeFileSync(path.join(fixture, file), content);
    };
    try {
      ['aaa', 'bbb', 'ccc', 'yyy', 'zzz'].forEach((name) =>
        write(`components/${name}/styles.module.scss`, '.root {}'),
      );
      // A relative bare import puts zzz before aaa.
      write('components/aaa/index.tsx', "import '../zzz/styles.module.scss';");
      // A type-only import makes no edge: ccc stays before yyy by path.
      write(
        'components/ccc/index.tsx',
        "import type { Y } from '../yyy';\nimport { type Z } from '../yyy';",
      );
      // An import of what it renders puts yyy before bbb.
      write('components/bbb/index.tsx', "import { Y } from '../yyy';");

      expect(
        orderCssModules(fixture).map((module) =>
          path.basename(path.dirname(module)),
        ),
      ).toEqual(['ccc', 'yyy', 'bbb', 'zzz', 'aaa']);
      expect(listBareModuleImports(fixture)).toEqual([
        [
          path.join(fixture, 'components/zzz/styles.module.scss'),
          path.join(fixture, 'components/aaa/styles.module.scss'),
        ],
      ]);

      write('components/aaa/index.tsx', "import 'x/styles.module.scss';");
      expect(() => orderCssModules(fixture)).toThrow(/can't resolve/);
    } finally {
      rmSync(fixture, { recursive: true, force: true });
    }
  });

  test('no selectors that the browsers of the apps cannot parse', async () => {
    // client and admin build for Chrome 87, Firefox 78 and Safari 14: there a
    // rule with `:where()` or `:is()` (Chrome 88), `:has()` or a list in
    // `:not()` is dropped, and tests in current browsers don't show it. Use a
    // class of the state instead.
    const allowed: Record<string, RegExp> = {
      // Only focus colors are lost.
      'components/file-field/styles.module.scss':
        /:has\(input:focus-visible\)$/,
      // Rules of their own next to those for `:focus-visible` and
      // `:focus-within`, which every browser has.
      // Without them only the focus ring of the thumb is lost and the
      // controls hide while the focus is on one of them.
      'components/message/video/styles.module.scss':
        /^\.bh-message-video:has\(:focus-visible\) \.bh-message-video__(controls|mini-progress), \.bh-message-video:has\(:focus-visible\) \.bh-message-video__(center|badge)$/,
      'components/message/video/timeline/styles.module.scss':
        /^\.bh-message-video-timeline:has\(:focus-visible\) \.bh-message-video-timeline__thumb$/,
      'components/text-field/styles.module.scss':
        /^\.[\w-]+:where\((:hover, )?:focus-within\)( > svg path)?$/,
      // Without `:has()` an empty bubble stays under the attachments of a
      // message.
      'components/message/styles.module.scss':
        /^\.bh-message__block-user:not\(:has\(\[data-message-content\] > \*\)\)$/,
    };
    const found: string[] = [];
    await Promise.all(
      orderCssModules(srcPath).map(async (module) => {
        const file = path.relative(srcPath, module).split(path.sep).join('/');
        const { css } = await compileScss(module, srcPath);
        postcss.parse(css).walkRules(({ selector }) => {
          if (
            /:where\(|:is\(|:has\(|:not\([^()]*,/.test(selector) &&
            !allowed[file]?.test(selector)
          ) {
            found.push(`${file}: ${selector}`);
          }
        });
      }),
    );
    expect(found).toEqual([]);
  });

  test('endless animations change only the opacity and the transform', async () => {
    // Anything else (`background`, `box-shadow`) is painted by the main
    // thread on every frame for as long as the element is on the page: put
    // the second look over the first in a pseudo-element and animate its
    // opacity (skeleton/styles.module.scss).
    const found: string[] = [];
    await Promise.all(
      orderCssModules(srcPath).map(async (module) => {
        const file = path.relative(srcPath, module).split(path.sep).join('/');
        const root = postcss.parse((await compileScss(module, srcPath)).css);
        const endless = new Set<string>();
        root.walkDecls(/^animation(-name)?$/, ({ value, parent }) => {
          const isEndless =
            value.includes('infinite') ||
            (parent as postcss.Rule).some(
              (node) => node.type === 'decl' && node.value.includes('infinite'),
            );
          if (isEndless) {
            value.split(/[\s,]+/).forEach((word) => endless.add(word));
          }
        });
        root.walkAtRules('keyframes', (keyframes) => {
          if (!endless.has(keyframes.params)) {
            return;
          }
          keyframes.walkDecls(({ prop }) => {
            if (!['opacity', 'transform'].includes(prop)) {
              found.push(`${file}: ${keyframes.params} animates ${prop}`);
            }
          });
        });
      }),
    );
    expect(found).toEqual([]);
  });

  test('the theme constants are the same in every theme', () => {
    expect(findThemesWithOtherConstants()).toEqual([]);
  });

  test('class names are readable and scoped by folder', () => {
    const scopedName = createScopedName(srcPath);
    const module = (file: string) => path.join(srcPath, file);

    expect(
      scopedName('root', module('components/badge/styles.module.scss')),
    ).toBe('bh-badge');
    expect(
      scopedName('text', module('components/badge/styles.module.scss')),
    ).toBe('bh-badge__text');
    expect(
      scopedName('root', module('components/tariff/card/styles.module.scss')),
    ).toBe('bh-tariff-card');
    expect(
      scopedName('bar', module('components/badge/progress.module.scss?used')),
    ).toBe('bh-badge-progress__bar');
    expect(
      scopedName('body', module('components/menu/stories/styles.module.scss')),
    ).toBe('story-menu__body');
    expect(
      scopedName('row', module('stories/static-css/page.module.scss')),
    ).toBe('story-static-css-page__row');
    expect(() =>
      scopedName('root', path.join(srcPath, '../other.module.scss')),
    ).toThrow();
  });

  test('lengths follow the scale', async () => {
    const { css, classes } = await compileScss(
      path.join(srcPath, 'components/divider/styles.module.scss'),
      srcPath,
    );
    const root = postcss.parse(css);
    const container = root.nodes.find(
      (node): node is postcss.Rule =>
        node.type === 'rule' && node.selector === `.${classes.container}`,
    );

    expect(readDeclarations(container?.nodes)).toContainEqual([
      'gap',
      scaleValue('gap', '16px'),
    ]);
    expect(readDeclarations(container?.nodes)).toContainEqual([
      'padding',
      scaleValue('padding', '2px 0'),
    ]);
  });

  test('a Typography variant class has the declarations of its variant', async () => {
    const { css, classes } = await compileScss(
      path.join(srcPath, 'components/typography/styles.module.scss'),
      srcPath,
    );
    const root = postcss.parse(css);
    const scaled = (declarations: Record<string, string> = {}) =>
      Object.entries(declarations).map(([property, value]) => [
        property,
        scaleValue(property, value),
      ]);

    Object.entries(typographyVariantStyles).forEach(
      ([variant, { base, tablet, mobile }]) => {
        const selector = `.${classes[variant]}`;
        const rules: { media: string; declarations: string[][] }[] = [];
        root.walkRules(selector, (rule) => {
          const parent = rule.parent as postcss.AtRule | postcss.Root;
          rules.push({
            media: parent.type === 'atrule' ? parent.params : '',
            declarations: readDeclarations(rule.nodes),
          });
        });

        // The base, then tablet, then mobile: on a phone both match.
        expect(rules, variant).toEqual([
          { media: '', declarations: scaled(base) },
          ...(tablet
            ? [{ media: '(max-width: 1060px)', declarations: scaled(tablet) }]
            : []),
          ...(mobile
            ? [{ media: '(max-width: 550px)', declarations: scaled(mobile) }]
            : []),
        ]);
      },
    );
  });

  test('images referenced by url() are inlined like imported images', async () => {
    const svgToMiniDataURI = (await import('mini-svg-data-uri')).default;
    const folder = path.join(srcPath, 'components/background');
    const svgFile = path.join(folder, 'assets/grid.svg');
    const files: string[] = [];
    const { css } = await postcss([
      inlineAssets({ onFile: (file) => files.push(file) }),
    ]).process(
      [
        ".a { background: url('./assets/grid.svg') no-repeat; }",
        '.b { background: url(data:image/png;base64,AAAA); }',
        '.c { background: url("https://example.com/a.svg"); }',
        '.d { background: url(__VITE_ASSET__CY7VoZKM__); }',
      ].join('\n'),
      { from: path.join(folder, 'styles.module.scss') },
    );

    const dataUri = svgToMiniDataURI(readFileSync(svgFile, 'utf8'));
    expect(toDataUri(svgFile)).toBe(dataUri);
    expect(css).toContain(
      `.a { background: url(${JSON.stringify(dataUri)}) no-repeat; }`,
    );
    expect(css).toContain(
      '.b { background: url(data:image/png;base64,AAAA); }',
    );
    expect(css).toContain(
      '.c { background: url("https://example.com/a.svg"); }',
    );
    expect(files).toEqual([svgFile]);
  });

  test('Section and Background bring their images in their CSS', async () => {
    const svgToMiniDataURI = (await import('mini-svg-data-uri')).default;
    const cases = [
      ['section', 'bg-lines', 'background-image', 'bg-lines.svg'],
      ['background', 'grid', 'background', 'grid.svg'],
    ] as const;

    await Promise.all(
      cases.map(async ([folder, local, property, image]) => {
        const { css, classes } = await compileScss(
          path.join(srcPath, `components/${folder}/styles.module.scss`),
          srcPath,
        );
        const dataUri = svgToMiniDataURI(
          readFileSync(
            path.join(srcPath, `components/${folder}/assets/${image}`),
            'utf8',
          ),
        );
        let value: string | undefined;
        postcss.parse(css).walkRules(`.${classes[local]}`, (rule) => {
          rule.walkDecls(property, (declaration) => {
            value = declaration.value;
          });
        });

        expect(value, folder).toBe(`url(${JSON.stringify(dataUri)})`);
      }),
    );
  });

  test('in Vite the plugins leave CSS other than the package SCSS alone', async () => {
    const { plugins } = createViteCssOptions(srcPath).postcss;
    const css = '.a { padding: 12px; background: url("./font.woff2"); }';
    const process = (from: string) =>
      postcss(plugins)
        .process(css, { from })
        .then((r) => r.css);

    // Storybook's own CSS, normalize.css, KaTeX: as written.
    expect(await process(path.join(srcPath, '../../../iframe.html'))).toBe(css);
    expect(
      await process(path.join(srcPath, '../node_modules/katex/katex.css')),
    ).toBe(css);
    expect(await process(path.join(srcPath, 'story-decorator/style.css'))).toBe(
      css,
    );
    // Without `include` (the package build): every file.
    const scaled = await postcss([bothubScale()]).process(
      '.a { padding: 12px; }',
      {
        from: 'any.css',
      },
    );
    expect(scaled.css).toBe(
      `.a { padding: ${scaleValue('padding', '12px')}; }`,
    );
  });

  test('in Vite a CSS module of a dependency gets a hashed name', () => {
    const { generateScopedName } = createViteCssOptions(srcPath).modules;
    const dependencyModule = path.join(
      srcPath,
      '../node_modules/some-lib/button.module.css',
    );

    expect(
      generateScopedName(
        'root',
        path.join(srcPath, 'components/x/styles.module.scss'),
      ),
    ).toBe('bh-x');
    expect(generateScopedName('root', dependencyModule)).toMatch(
      /^root_[0-9a-f]{8}$/,
    );
    expect(generateScopedName('root', `${dependencyModule}?used`)).toBe(
      generateScopedName('root', dependencyModule),
    );
  });
});
