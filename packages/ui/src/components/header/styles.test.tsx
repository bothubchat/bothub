// @vitest-environment node
import postcss from 'postcss';
import { describe, expect, test } from 'vitest';
import { scaleValue } from '@/ui/styles/scale/static';
import { AdaptiveOptions } from '@/ui/tests/adaptive';
import {
  compileComponentStyles,
  CssRule,
  getAdaptiveRules,
  readRules,
} from '@/ui/tests/compiled-styles';
import { headerMenuOpenAttribute } from './menu/body-lock';

/** Property → value by media query, the later declaration winning. */
type Cascade = Record<string, Record<string, string>>;

const toCascade = (rules: CssRule[]): Cascade => {
  const cascade: Cascade = {};
  rules.forEach(({ media, declarations }) => {
    cascade[media] = { ...cascade[media], ...Object.fromEntries(declarations) };
  });
  return cascade;
};

interface Part {
  /** The SCSS module, from `components`. */
  module: string;
  /** The classes the part has for these props. */
  classes: string[];
  /** The rules of each width for these props. */
  ranges: AdaptiveOptions[];
  /** Queries of other rules. */
  otherQueries?: string[];
}

// The parts of a header and a footer for each branch of their props.
const parts: Record<string, Part> = {
  'Header main': {
    module: 'header',
    classes: ['root', 'main'],
    ranges: [
      {
        merge: true,
        desktop: 'height: 89px;',
        mobile: 'height: 70px;',
      },
    ],
  },
  'Header dashboard': {
    module: 'header',
    classes: ['root', 'dashboard'],
    ranges: [
      {
        variant: 'dashboard',
        merge: true,
        desktop: 'height: 82px;',
        tablet: 'height: 76px; z-index: 7;',
        mobile: 'height: 70px;',
      },
    ],
  },
  'Header admin': {
    module: 'header',
    classes: ['root', 'dashboard', 'admin'],
    ranges: [
      {
        variant: 'dashboard',
        merge: true,
        desktop: 'height: 82px;',
        tablet: 'height: 76px; z-index: 7;',
        mobile: 'height: 70px;',
      },
      {
        variant: 'dashboard',
        mobile: 'padding: 0;',
      },
    ],
  },
  'HeaderContent dashboard': {
    module: 'header',
    classes: ['content', 'content-dashboard'],
    ranges: [
      {
        variant: 'dashboard',
        desktop: 'border-radius: 17px; padding: 0px 26.5px;',
        tablet: 'border-radius: 17px; padding: 0px 18px;',
        mobile: 'padding: 0px 16px;',
      },
    ],
  },
  'HeaderContent admin': {
    module: 'header',
    classes: ['content', 'content-dashboard', 'content-admin'],
    ranges: [
      {
        variant: 'dashboard',
        desktop: 'border-radius: 17px; padding: 0px 26.5px;',
        tablet: 'border-radius: 17px; padding: 0px 18px;',
        mobile: 'padding: 0px 16px;',
      },
      {
        variant: 'dashboard',
        mobile: 'border-radius: 18px;',
      },
    ],
  },
  ...Object.fromEntries(
    (['main', 'admin'] as const).flatMap((variant) =>
      (['desktop', 'tablet', 'mobile'] as const).map((screenSize) => {
        const shownOnMobile =
          variant === 'admin'
            ? screenSize === 'tablet'
            : screenSize === 'mobile';
        return [
          `HeaderContainerContent ${variant} ${screenSize}`,
          {
            module: 'header',
            classes: [
              'container-content',
              ...(screenSize === 'mobile'
                ? []
                : [`container-content-${screenSize}`]),
              ...(shownOnMobile ? ['container-content-mobile'] : []),
            ],
            ranges: [
              {
                variant: 'dashboard',
                desktop: `display: ${screenSize === 'desktop' ? 'flex' : 'none'}; justify-content: space-between;`,
                tablet: `display: ${screenSize === 'tablet' ? 'flex' : 'none'}; border-radius: 0; padding: 8px; justify-content: space-between; z-index: 7;`,
                mobile: `display: ${shownOnMobile ? 'flex' : 'none'}; border-radius: 0; padding: 8px; justify-content: space-between; z-index: 7;`,
              },
            ],
          } satisfies Part,
        ];
      }),
    ),
  ),
  HeaderLeft: {
    module: 'header',
    classes: ['left'],
    ranges: [
      {
        variant: 'dashboard',
        tablet: 'flex: 1;',
      },
    ],
  },
  HeaderCenter: {
    module: 'header',
    classes: ['center'],
    ranges: [
      {
        variant: 'dashboard',
        tablet: 'flex: 1; justify-content: center;',
      },
    ],
  },
  HeaderRight: {
    module: 'header',
    classes: ['right'],
    ranges: [
      {
        variant: 'dashboard',
        tablet: 'gap: 8px; flex: 1; justify-content: end;',
      },
    ],
  },
  ...Object.fromEntries(
    (['main', 'dashboard'] as const).flatMap((variant) => [
      [
        `HeaderNav ${variant} in menu`,
        {
          module: 'header/nav',
          classes: ['root', 'in-menu', `in-menu-${variant}`],
          ranges: [
            {
              variant,
              tablet: 'gap: 38px;',
              mobile: 'gap: 30px;',
            },
          ],
        },
      ],
      [
        `HeaderNav ${variant}`,
        {
          module: 'header/nav',
          classes: ['root', 'bar', ...(variant === 'main' ? ['bar-main'] : [])],
          ranges: [
            {
              variant,
              merge: true,
              tablet: 'display: none;',
            },
          ],
        },
      ],
      [
        `HeaderUser ${variant} in menu`,
        {
          module: 'header/user',
          classes: ['root', 'in-menu', `in-menu-${variant}`],
          ranges: [
            {
              variant,
              desktop: 'display: none;',
              tablet: 'display: none;',
            },
          ],
        },
      ],
      [
        `HeaderUser ${variant}`,
        {
          module: 'header/user',
          classes: ['root', `bar-${variant}`],
          ranges: [
            {
              variant,
              mobile: 'display: none;',
            },
          ],
        },
      ],
      [
        `HeaderMenuToggleButton ${variant}`,
        {
          module: 'header/menu/toggle-button',
          classes: ['root'],
          ranges: [
            {
              variant,
              desktop: 'display: none;',
            },
          ],
        },
      ],
    ]),
  ),
  'HeaderMenuContent main': {
    module: 'header/menu',
    classes: ['content', 'content-main'],
    ranges: [
      {
        desktop: 'display: none; height: calc(100vh - 89px);',
        tablet: 'height: calc(100vh - 89px);',
        mobile: 'height: calc(100vh - 70px);',
      },
    ],
  },
  'HeaderMenuContent dashboard': {
    module: 'header/menu',
    classes: ['content', 'content-dashboard', 'content-not-preset'],
    ranges: [
      {
        variant: 'dashboard',
        desktop: 'display: none; height: calc(100vh - 82px);',
        tablet:
          'display: none; padding: 42px 18px; height: calc(100vh - 76px);',
        mobile:
          'display: none; padding: 32px 16px; height: calc(100vh - 70px);',
      },
    ],
  },
  // No height on mobile.
  'HeaderMenuContent dashboard preset': {
    module: 'header/menu',
    classes: ['content', 'content-dashboard'],
    ranges: [
      {
        variant: 'dashboard',
        desktop: 'display: none; height: calc(100vh - 82px);',
        tablet: 'padding: 42px 18px; height: calc(100vh - 76px);',
        mobile: 'padding: 32px 16px;',
      },
    ],
  },
  FooterMobile: {
    module: 'footer/mobile',
    classes: ['root'],
    // `@supports (-webkit-touch-callout: none)`, the safe area on iOS.
    otherQueries: ['(max-width: 900px)'],
    ranges: [
      {
        variant: 'dashboard',
        mobile: 'display: flex;',
      },
    ],
  },
};

describe('header and footer styles', () => {
  test('the rules of every width are in its media query', async () => {
    for (const [name, part] of Object.entries(parts)) {
      // eslint-disable-next-line no-await-in-loop
      const { css, classes } = await compileComponentStyles(part.module);
      const { '': expectedBase = {}, ...expected } = toCascade(
        part.ranges.flatMap(getAdaptiveRules),
      );
      part.classes.forEach((className) =>
        expect(classes[className], `${name}: .${className}`).toBeDefined(),
      );
      const selector = new RegExp(
        `^\\.(${part.classes.map((className) => classes[className]).join('|')})$`,
      );
      const { '': base = {}, ...cascade } = toCascade(readRules(css, selector));
      part.otherQueries?.forEach((media) => {
        expect(cascade[media], `${name} ${media}`).toBeDefined();
        delete cascade[media];
      });

      // Every media query with the same declarations, and no other query.
      expect(cascade, name).toEqual(expected);
      // With `merge` the desktop style has no query.
      expect(base, name).toMatchObject(expectedBase);
    }
  });

  test('an open menu locks the page scroll', async () => {
    const { css } = await compileComponentStyles('header/menu');
    const rules: Record<string, string[]> = {};
    postcss.parse(css).walkRules((rule) => {
      rule.walkDecls(({ prop, value }) => {
        rules[rule.selector] = [
          ...(rules[rule.selector] ?? []),
          `${prop}: ${value}`,
        ];
      });
    });

    expect(rules[`body[${headerMenuOpenAttribute}]`]).toEqual([
      'overflow: hidden',
      `max-height: ${scaleValue('max-height', '100vh')}`,
      'max-height: 100lvh',
    ]);
  });
});
