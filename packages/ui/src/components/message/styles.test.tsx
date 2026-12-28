// @vitest-environment node
import path from 'path';
import postcss from 'postcss';
import { renderToString } from 'react-dom/server';
import {
  css,
  RuleSet,
  ServerStyleSheet,
  styled,
  ThemeProvider,
} from 'styled-components';
import { describe, expect, test } from 'vitest';
import { adaptive } from '@/ui/adaptive';
import { standardDark, THEMES, withThemeCssVariablesFlag } from '@/ui/theme';
import { chatWidthProperty } from '@/ui/theme/chat-width';
import { scaleValue } from '@/ui/styles/scale/static';
import { colorToRgba } from '@/ui/utils';
import { messageRevealOnHover } from './mixin';
// The build pipeline of the package, the one Storybook and Vitest run too.
// eslint-disable-next-line import/no-relative-packages
import { compileScss } from '../../../build/scss';

const srcPath = path.resolve(__dirname, '../..');

const compile = (folder: string) =>
  compileScss(path.join(__dirname, folder, 'styles.module.scss'), srcPath);

// `(min-width:1061px)` and `(min-width: 1061px)` are the same query: stylis
// drops the space. A media query inside another one is their `and`.
const getMedia = (rule: postcss.Rule): string => {
  const queries: string[] = [];
  let { parent } = rule as postcss.ChildNode;
  while (parent && parent.type === 'atrule') {
    queries.unshift(
      (parent as postcss.AtRule).params
        .replace(/\s*:\s*/g, ': ')
        .replace(/\s+/g, ' '),
    );
    parent = parent.parent as postcss.Container | undefined;
  }
  return queries.join(' and ');
};

const normalizeValue = (value: string): string =>
  value.replace(/\s+/g, ' ').replace(/,\s*/g, ', ').toLowerCase();

/** Property → value by media query, the later declaration winning. */
type Cascade = Record<string, Record<string, string>>;

/** The cascade of the rules of `selector`, in their order in `cssText`. */
const readCascade = (cssText: string, selector: string): Cascade => {
  const cascade: Cascade = {};
  postcss.parse(cssText).walkRules((rule) => {
    if (!rule.selectors.includes(selector)) {
      return;
    }
    const media = getMedia(rule);
    rule.walkDecls(({ prop, value, important }) => {
      cascade[media] = {
        ...cascade[media],
        [prop]: `${normalizeValue(value)}${important ? ' !important' : ''}`,
      };
    });
  });
  return cascade;
};

const theme = withThemeCssVariablesFlag(standardDark);

/** The cascade of a styled template, scaled like the package build. */
const renderStyled = (rules: RuleSet<object>): Cascade => {
  const Probe = styled.div.withConfig({ componentId: 'probe' })`
    ${rules}
  `;
  const sheet = new ServerStyleSheet();
  try {
    const html = renderToString(
      sheet.collectStyles(
        <ThemeProvider theme={theme}>
          <Probe />
        </ThemeProvider>,
      ),
    );
    const className = /class="probe ([^"]+)"/.exec(html)?.[1];
    const cascade = readCascade(
      sheet.getStyleTags().replace(/<style[^>]*>|<\/style>/g, ''),
      `.${className}`,
    );
    return Object.fromEntries(
      Object.entries(cascade).map(([media, declarations]) => [
        media,
        Object.fromEntries(
          Object.entries(declarations).map(([prop, value]) => [
            prop,
            normalizeValue(scaleValue(prop, value)),
          ]),
        ),
      ]),
    );
  } finally {
    sheet.seal();
  }
};

const withoutBase = (cascade: Cascade): Cascade =>
  Object.fromEntries(Object.entries(cascade).filter(([media]) => media));

describe('the media queries of the Message styles', () => {
  test('the scrolling element of Messages is the former adaptive()', async () => {
    const { css: cssText, classes } = await compile('list');
    const expected = renderStyled(css`
      ${adaptive({
        variant: 'dashboard',
        desktop: css`
          padding: 43px 34px;
          padding-bottom: 106px;
        `,
        tablet: css`
          padding: 43px 24px;
          padding-bottom: 106px;
        `,
        mobile: css`
          padding: 24px 16px;
          padding-bottom: 78px;
        `,
      })}
    `);

    expect(Object.keys(expected)).toEqual([
      '(min-width: 1061px)',
      '(min-width: 601px) and (max-width: 1060px)',
      '(max-width: 600px)',
    ]);
    expect(withoutBase(readCascade(cssText, `.${classes.scroller}`))).toEqual(
      expected,
    );
  });

  test('the text area is the former adaptive()', async () => {
    const { css: cssText, classes } = await compile('.');

    expect(
      withoutBase(readCascade(cssText, `.${classes['text-area']}`)),
    ).toEqual(
      renderStyled(css`
        ${adaptive({
          desktop: css`
            font-size: 16px;
          `,
          tablet: css`
            font-size: 14px;
          `,
          mobile: css`
            font-size: 14px;
          `,
        })}
      `),
    );
  });

  test('MessageButtons on a touch screen are the former adaptive()', async () => {
    const { css: cssText, classes } = await compile('button/list');

    expect(withoutBase(readCascade(cssText, `.${classes.root}`))).toEqual(
      renderStyled(css`
        ${adaptive({
          touch: css`
            max-width: 512px;
          `,
        })}
      `),
    );
    expect(withoutBase(readCascade(cssText, `.${classes.content}`))).toEqual(
      renderStyled(css`
        ${adaptive({
          touch: css`
            flex-wrap: nowrap;
          `,
        })}
      `),
    );
  });

  test('the parts of a message on a phone', async () => {
    const mobile = `(max-width: ${standardDark.mobile.maxWidth})`;
    const { css: cssText, classes } = await compile('.');
    const phone = (selector: string) => readCascade(cssText, selector)[mobile];
    const px = (prop: string, value: string) =>
      normalizeValue(scaleValue(prop, value));

    expect(phone(`.${classes['column-user']}`)).toEqual({ 'max-width': '86%' });
    expect(phone(`.${classes['content-assistant']}`)).toEqual({
      'grid-template-areas':
        "'avatar top' 'files files' 'block block' 'buttons buttons'".replace(
          /'/g,
          '"',
        ),
      'column-gap': px('column-gap', '8px'),
    });
    expect(phone(`.${classes['top-assistant']}`)).toEqual({
      'min-height': px('min-height', '24px'),
    });
    expect(phone(`.${classes['avatar-wrapper']}`)).toEqual({
      width: px('width', '24px'),
      height: px('height', '24px'),
    });
    expect(phone(`.${classes['avatar-wrapper']} .${classes.avatar}`)).toEqual({
      transform: 'scale(0.8)',
      'transform-origin': 'top left',
    });
    expect(phone(`.${classes['avatar-wrapper-nameless']}`)).toEqual({
      display: 'none',
    });
    expect(phone(`.${classes.buttons}`)).toEqual({ 'margin-left': '0' });

    const actions = await compile('actions');
    const actionsPhone = (name: string) =>
      readCascade(actions.css, `.${actions.classes[name]}`)[mobile];

    expect(actionsPhone('assistant')).toEqual({
      'min-width': px('min-width', '40px'),
    });
    expect(actionsPhone('user')).toBeUndefined();
    expect(actionsPhone('option')).toEqual({
      'min-height': px('min-height', '44px'),
    });
    expect(actionsPhone('button-regular')).toEqual({
      width: px('width', '40px'),
      height: px('height', '40px'),
      'border-radius': px('border-radius', '10px'),
    });
    expect(actionsPhone('button-compact')).toBeUndefined();
  });

  test('`reveal` is the exported messageRevealOnHover mixin', async () => {
    const { css: cssText, classes } = await compile('.');
    const expected = renderStyled(messageRevealOnHover);

    expect(Object.keys(expected)).toEqual([
      '(hover: hover) and (pointer: fine)',
      '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: reduce)',
    ]);
    expect(readCascade(cssText, `.${classes.reveal}`)).toEqual(expected);
  });

  test('the scroll button without motion: shown at once, hidden after the fade', async () => {
    const { css: cssText, classes } = await compile('scroll-button');
    const media = '(prefers-reduced-motion: reduce)';
    const root = readCascade(cssText, `.${classes.root}`);
    const visible = readCascade(cssText, `.${classes.visible}`);

    expect(root[media]).toEqual({
      transform: 'translatex(-50%)',
      transition: 'opacity 150ms linear, visibility 0s linear 150ms',
    });
    expect(visible[media]).toEqual({
      transition: 'opacity 150ms linear, visibility 0s linear 0ms',
    });
    // They win over the transform and the transition of `.visible`.
    expect(cssText.lastIndexOf(`@media ${media}`)).toBeGreaterThan(
      cssText.indexOf(`.${classes.visible} {`),
    );
  });
});

/** `colorToRgba`, `#RRGGBBAA`, as Sass writes it. */
const toSassColor = (color: string, alpha: number): string => {
  const channels = (colorToRgba(color, alpha).match(/[\da-f]{2}/gi) ?? []).map(
    (channel) => parseInt(channel, 16),
  );
  const [r, g, b, a] = channels;
  return `rgba(${r}, ${g}, ${b}, ${Number((a / 255).toFixed(10))})`;
};

describe('the constants of the Message styles', () => {
  test('the shades of the default black are those of the theme', async () => {
    const actions = await compile('actions');
    const sheet = await compile('actions/sheet');
    const shadow = (offset: string, alpha: number, black: string) =>
      normalizeValue(
        scaleValue('box-shadow', `${offset} ${toSassColor(black, alpha)}`),
      );

    Object.values(THEMES)
      .flatMap(({ dark, light }) => [dark, light])
      .forEach(({ default: { colors } }) => {
        const { black } = colors.base;

        expect(
          readCascade(actions.css, `.${actions.classes.modal}`)[''][
            'box-shadow'
          ],
        ).toBe(shadow('0 16px 40px', 0.45, black));
        expect(
          readCascade(sheet.css, `.${sheet.classes.root}`)['']['box-shadow'],
        ).toBe(shadow('0 -20px 50px', 0.5, black));
        expect(
          readCascade(sheet.css, `.${sheet.classes.backdrop}`)[''].background,
        ).toBe(toSassColor(black, 0.62));
      });
  });

  test('the layers and the width of the feed are those of the theme', async () => {
    const list = await compile('list');
    const button = await compile('scroll-button');
    const sheet = await compile('actions/sheet');

    expect(
      readCascade(list.css, `.${list.classes.container}`)['']['max-width'],
    ).toBe(
      // Set inline from the theme, theme/chat-width.ts.
      `var(${chatWidthProperty}, ${scaleValue('max-width', standardDark.dashboard.chat.containerWidth)})`,
    );
    expect(
      readCascade(button.css, `.${button.classes.root}`)['']['z-index'],
    ).toBe(String(standardDark.zIndex.header));
    ['root', 'backdrop'].forEach((name) =>
      expect(
        readCascade(sheet.css, `.${sheet.classes[name]}`)['']['z-index'],
      ).toBe(String(standardDark.zIndex.modal)),
    );
  });
});

describe('the selectors of the Message styles', () => {
  // `:global(.bh-…)` isn't checked by the build.
  test('the classes of other modules exist', async () => {
    const [actions, scrollbar] = await Promise.all([
      compile('actions'),
      compile('../scrollbar'),
    ]);
    const known = new Set([
      ...Object.values(actions.classes),
      ...Object.values(scrollbar.classes),
    ]);

    const found = await Promise.all(
      ['actions/sheet', 'button/list'].map(async (folder) => {
        const { css: cssText, classes } = await compile(folder);
        const own = new Set(Object.values(classes));
        return [...cssText.matchAll(/\.(bh-[\w-]+)/g)]
          .map(([, name]) => name)
          .filter((name) => !own.has(name));
      }),
    );

    expect([...new Set(found.flat())].sort()).toEqual([
      'bh-message-actions__option',
      'bh-message-actions__option-content',
      'bh-message-actions__option-text',
      'bh-scrollbar__wrapper',
    ]);
    found.flat().forEach((name) => expect(known.has(name), name).toBe(true));
  });

  // An app may load normalize.css after the package's CSS: its rules for
  // `[type='button']` are as strong as a class.
  test('the unset buttons keep their look under normalize.css', async () => {
    const cases = [
      ['actions', 'button', true],
      ['actions', 'option', false],
      ['versions', 'switch-button', true],
    ] as const;

    await Promise.all(
      cases.map(async ([folder, name, hasOutline]) => {
        const { css: cssText, classes } = await compile(folder);
        const selector = `button.${classes[name]}`;

        expect(readCascade(cssText, `.${classes[name]}`)[''].all).toBe('unset');
        expect(readCascade(cssText, selector)['']).toEqual({
          '-webkit-appearance': 'none',
          appearance: 'none',
        });
        expect(
          readCascade(cssText, `${selector}:focus-visible`)['']?.outline,
        ).toBe(
          hasOutline
            ? normalizeValue(
                scaleValue(
                  'outline',
                  '2px solid var(--bothub-tokens-border-focus)',
                ),
              )
            : undefined,
        );
      }),
    );
  });

  // As strong as the former `& ${MessageImageButtonZoneWrapper}`: over the
  // centering of the zone, wherever its CSS is.
  test('the arrows over an image move the button in its zone', async () => {
    const { css: cssText, classes } = await compile('.');
    const arrow = (name: string) =>
      readCascade(cssText, `.${classes[name]} > :first-child`);

    expect(arrow('image-left-arrow')).toEqual({
      '': { 'justify-content': 'flex-start' },
    });
    expect(arrow('image-right-arrow')).toEqual({
      '': { 'justify-content': 'flex-end' },
    });
    expect(arrow('image-top-arrow')).toEqual({
      '': { 'align-items': 'flex-start' },
    });
    expect(arrow('image-bottom-arrow')).toEqual({
      '': { 'align-items': 'flex-end' },
    });
  });

  // A browser without `:has()` drops the whole rule it is in.
  test('the rule of an empty bubble is a rule of its own', async () => {
    const { css: cssText, classes } = await compile('.');
    const selectors: string[] = [];
    postcss.parse(cssText).walkRules(({ selector }) => {
      if (selector.includes(':has(')) {
        selectors.push(selector);
      }
    });

    expect(selectors).toEqual([
      `.${classes['block-user']}:not(:has([data-message-content] > *))`,
    ]);
  });
});
