// @vitest-environment node
import { describe, expect, test } from 'vitest';
import {
  readScssRules,
  readValues,
  renderAdaptiveQueries,
  type ScssRule,
} from '@/ui/tests/scss-rules';

const read = (folder: string) =>
  readScssRules(`components/message/components${folder && `/${folder}`}`);

const declarationsOf = (rules: ScssRule[], selector: string) =>
  rules.find((rule) => rule.selector === selector && !rule.media)?.declarations;

const selectorsOf = (rules: ScssRule[]) =>
  rules.map(({ media, selector }) =>
    media ? `${media} ${selector}` : selector,
  );

const kinds = ['default', 'green', 'purple', 'custom'];

describe('styles of the message components', () => {
  test('selected code has the colors of selected text, over highlight.js', async () => {
    const texts = await read('');
    const code = await read('code/multiline/content');

    kinds.forEach((kind) => {
      const text = declarationsOf(
        texts,
        `.bh-message-components__selection-${kind}::selection`,
      );
      expect(text, kind).toHaveLength(2);

      const important = text?.map((declaration) => `${declaration} !important`);
      const block = '.bh-message-components-code-multiline-content';
      expect(declarationsOf(code, `${block}__${kind}::selection`)).toEqual(
        important,
      );
      expect(declarationsOf(code, `${block}__${kind} *::selection`)).toEqual(
        important,
      );
    });
  });

  test('the media queries are those adaptive() rendered', async () => {
    const queriesOf = async (folder: string) => [
      ...new Set(
        (await read(folder)).map(({ media }) => media).filter(Boolean),
      ),
    ];

    expect(await queriesOf('image')).toEqual(renderAdaptiveQueries(['touch']));
    expect(await queriesOf('image/grid')).toEqual(
      renderAdaptiveQueries(['mobile'], { merge: true }),
    );
    expect(await queriesOf('code/multiline/content')).toEqual(
      renderAdaptiveQueries(['miniTablet', 'mobile', 'touch'], {
        variant: 'dashboard',
      }),
    );
  });

  test('the background of the code wins over the theme of highlight.js', async () => {
    const block = '.bh-message-components-code-multiline-content';
    // `.hljs` is one class in a stylesheet loaded later.
    expect(
      declarationsOf(
        await read('code/multiline/content'),
        `${block}__code${block}__highlighted`,
      ),
    ).toEqual(['background-color: #0d1220']);
  });

  test('a message image is over the rules of Image and Button', async () => {
    const image = await read('image');
    const buttons = '.bh-message-components-image-button-list';

    // The specificity of the former `${MessageImageButtonsStyled}` selectors.
    expect(selectorsOf(image)).toEqual([
      '.bh-message-components-image',
      `.bh-message-components-image ${buttons}`,
      `only screen and (hover:none) and (pointer:coarse) .bh-message-components-image ${buttons}`,
      `.bh-message-components-image:hover ${buttons}`,
      '.bh-message-components-image__skeleton',
      '.bh-message-components-image__native',
      '.bh-message-components-image__native-loading',
      '.bh-message-components-image__native-clickable',
      '.bh-message-components-image__native-progress',
    ]);
    const content = '.bh-message-components-image-button__content';
    expect(selectorsOf(await read('image/button'))).toEqual([
      '.bh-message-components-image-button',
      '.bh-message-components-image-button__zone',
      content,
      `${content}${content}`,
      `${content}${content}:hover:not(:disabled)`,
    ]);
  });

  test('the table selects the cells by the class of the cell module', async () => {
    const table = await read('table');
    const cell = '.bh-message-components-table-cell';
    const content = '.bh-message-components-table__content';
    const row = '.bh-message-components-table__row';

    expect(selectorsOf(table)).toEqual([
      '.bh-message-components-table',
      content,
      `${content} ${row}:first-child ${cell}`,
      `${content} ${row}:not(:first-child) ${cell}`,
      `${content} ${row}:last-child ${cell}`,
      `${content} ${row} ${cell}`,
      `${content} ${row} ${cell}:last-child`,
      `${content} .bh-message-components-table__head~.bh-message-components-table__body ${row}:first-child ${cell}`,
    ]);
  });

  test('the classes one module selects of another exist', async () => {
    const folders = [
      'image',
      'image/grid',
      'image/button',
      'image/button/list',
      'table',
      'table/cell',
    ];
    const own = await Promise.all(
      folders.map(async (folder) => ({
        prefix: `.bh-message-components-${folder.replace(/\//g, '-')}`,
        rules: await read(folder),
      })),
    );
    const classNames = (rules: ScssRule[]) =>
      rules.flatMap(({ selector }) => selector.match(/\.[\w-]+/g) ?? []);
    const defined = new Set(
      own.flatMap(({ prefix, rules }) =>
        classNames(rules).filter(
          (name) => name === prefix || name.startsWith(`${prefix}__`),
        ),
      ),
    );

    own.forEach(({ rules }) =>
      classNames(rules).forEach((name) => {
        expect(defined.has(name), name).toBe(true);
      }),
    );
  });

  test('a copy button keeps its look with normalize.css after the package', async () => {
    const rules = await read('code/multiline/copy');
    const block = 'bh-message-components-code-multiline-copy';

    // `[type='button']` of normalize.css is as strong as one class.
    expect(readValues(rules, [`button.${block}`], 'appearance')).toEqual([
      'none',
    ]);
    expect(selectorsOf(rules)).toContain(`button.${block}:focus-visible`);
    expect(selectorsOf(rules)).not.toContain(`.${block}:focus-visible`);
  });
});
