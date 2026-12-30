// @vitest-environment node
import { describe, expect, test } from 'vitest';
import {
  readScssRules,
  readValues,
  getAdaptiveQueries,
  type ScssRule,
} from '@/ui/tests/scss-rules';
import { markdownClassNames } from './class-names';

const block = '.bh-message-markdown';
const componentsPrefix = '.bh-message-components-';

const readModules = async () => {
  const [markdown, texts, titles] = await Promise.all(
    [
      'components/message/markdown',
      'components/message/components',
      'components/message/components/title',
    ].map(readScssRules),
  );
  return { markdown, texts, titles };
};

const classNamesOf = (rules: ScssRule[]) =>
  new Set(rules.flatMap(({ selector }) => selector.match(/\.[\w-]+/g) ?? []));

const declarationsOf = (rules: ScssRule[], selector: string) =>
  rules
    .filter((rule) => rule.selector === selector && !rule.media)
    .flatMap(({ declarations }) => declarations);

/** The specificity of a selector: [classes, tags]. */
const getSpecificity = (selector: string): [number, number] => {
  const withoutNot = selector.replace(/:not\((.*?)\)/g, '$1');
  const classes = withoutNot.match(
    /\.[\w-]+|\[[^\]]+\]|:(?!before|after|:)[\w-]+/g,
  );
  const tags = withoutNot.match(
    /(^|[\s>~+])[a-z][\w]*|::[\w-]+|:(before|after)/g,
  );
  return [classes?.length ?? 0, tags?.length ?? 0];
};

describe('styles of the markdown elements', () => {
  test('the module styles the classes of the elements and no others', async () => {
    const { markdown } = await readModules();
    const selected = [...classNamesOf(markdown)].filter((name) =>
      name.startsWith('.bh-md-'),
    );

    expect(selected.sort()).toEqual(
      Object.values(markdownClassNames)
        .map((name) => `.${name}`)
        .sort(),
    );
  });

  test('the classes of the message components it selects exist', async () => {
    const { markdown } = await readModules();
    const selected = [...classNamesOf(markdown)].filter((name) =>
      name.startsWith(componentsPrefix),
    );
    const folders = [
      'paragraph',
      'bold',
      'italic',
      'strike',
      'blockquote',
      'code/inline',
      'pre',
      'code/multiline',
      'code/multiline/content',
      'list',
      'list/item',
      'title',
      'link',
    ];
    const defined = new Set(
      (
        await Promise.all(
          folders.map(async (folder) => {
            const prefix = componentsPrefix + folder.replace(/\//g, '-');
            const rules = await readScssRules(
              `components/message/components/${folder}`,
            );
            return [...classNamesOf(rules)].filter(
              (name) => name === prefix || name.startsWith(`${prefix}__`),
            );
          }),
        )
      ).flat(),
    );

    // The roots and a part: the last line of code.
    expect(selected.length).toBe(folders.length + 1);
    selected.forEach((name) => expect(defined.has(name), name).toBe(true));
  });

  test.each([
    ['assistant', [block], '1.6'],
    ['user', [block, `${block}__user`], '1.45'],
  ])(
    'keeps the line height of the %s message text on a phone',
    async (_variant, containers, lineHeight) => {
      const { markdown } = await readModules();

      ['.bh-md-p', '.bh-md-li'].forEach((name) => {
        const values = readValues(
          markdown,
          containers.map((container) => `${container} ${name}`),
          'line-height',
        );
        // The phone media query of `body-l-regular` is one of them.
        expect(values.length).toBeGreaterThan(2);
        expect(values.at(-1)).toBe(lineHeight);
      });
    },
  );

  test('selected text has the colors of the message components', async () => {
    const { markdown, texts } = await readModules();
    const cellColors: Record<string, [background: string, color: string]> = {
      default: ['tokens-accent-contrast', 'tokens-message-accent-default'],
      green: [
        'tokens-message-accent-green-inverse',
        'tokens-message-accent-green',
      ],
      purple: [
        'tokens-message-accent-purple-inverse',
        'tokens-message-accent-purple',
      ],
      custom: ['default-colors-base-white', 'message-color'],
      'custom-light': ['message-color', 'default-colors-base-white'],
    };

    ['default', 'green', 'purple', 'custom'].forEach((kind) => {
      const container = `${block}__selection-${kind}`;
      const text = declarationsOf(
        texts,
        `.bh-message-components__selection-${kind}::selection`,
      );
      expect(text, kind).toHaveLength(2);
      ['p', 'b', 'i', 'del', 'a', 'quote', 'summary', 'title', 'li'].forEach(
        (name) =>
          expect(
            declarationsOf(markdown, `${container} .bh-md-${name}::selection`),
            name,
          ).toEqual(text),
      );
    });
    Object.entries(cellColors).forEach(([kind, [background, color]]) =>
      expect(
        declarationsOf(
          markdown,
          `${block}__selection-${kind} .bh-md-cell-text::selection`,
        ),
        kind,
      ).toEqual([
        `background: var(--bothub-${background})`,
        `color: var(--bothub-${color})`,
      ]),
    );
  });

  test('the titles have the sizes of MessageTitle', async () => {
    const { markdown, titles } = await readModules();

    ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].forEach((tag) => {
      const sizes = declarationsOf(markdown, `${block} ${tag}.bh-md-title`);
      expect(sizes, tag).toHaveLength(3);
      expect(
        declarationsOf(titles, `.bh-message-components-title__${tag}`),
      ).toEqual(expect.arrayContaining(sizes));
    });
  });

  test('an element has rules of two classes, an app overrides them with three', async () => {
    const { markdown } = await readModules();
    const text = markdown.filter(({ selector }) =>
      /^\S+ \.bh-md-[\w-]+$/.test(selector),
    );

    expect(text.length).toBeGreaterThan(30);
    text.forEach(({ selector }) =>
      expect(getSpecificity(selector), selector).toEqual([2, 0]),
    );
    // nextjs-client: `&&&` on its own title of an essay card.
    expect(getSpecificity(`${block} h2.bh-md-title`)).toEqual([2, 1]);
  });

  test('the edges of a message win over the margins of its elements', async () => {
    const { markdown } = await readModules();
    const indexOf = (selector: string) =>
      markdown.findIndex((rule) => rule.selector === selector);
    const first = `${block}__line>*:first-child`;

    expect(getSpecificity(first)).toEqual([2, 0]);
    ['p', 'quote', 'title', 'list', 'hr', 'details'].forEach((name) => {
      const element = indexOf(`${block} .bh-md-${name}`);
      expect(element, name).toBeGreaterThan(-1);
      expect(element, name).toBeLessThan(indexOf(first));
    });
    expect(declarationsOf(markdown, `${block}__line>*:last-child`)).toEqual([
      'margin-bottom: 0px',
    ]);
  });

  test('the cursor follows the last element, smaller on a tablet', async () => {
    const { markdown } = await readModules();
    const cursor = markdown.filter(({ selector }) =>
      selector.startsWith(`${block}__typing:last-child>`),
    );
    const base = cursor.filter(({ media }) => !media);
    const tablet = cursor.filter(({ media }) => media);

    // Every element as a plain tag and as a message component, a table only as
    // a plain tag.
    expect(base).toHaveLength(22);
    base.forEach(({ selector }) =>
      expect(selector).toMatch(/:last-child:after$/),
    );
    expect(tablet.map(({ selector }) => selector)).toEqual(
      base.map(({ selector }) => selector),
    );
    expect([...new Set(tablet.map(({ media }) => media))]).toEqual(
      getAdaptiveQueries(['tablet'], { merge: true }),
    );
  });
});
