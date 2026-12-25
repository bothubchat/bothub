// @vitest-environment node
import path from 'path';
import postcss from 'postcss';
import { renderToString } from 'react-dom/server';
import {
  css,
  ServerStyleSheet,
  styled,
  ThemeProvider,
} from 'styled-components';
import { describe, expect, test } from 'vitest';
import { adaptive, AdaptiveOptions } from '@/ui/adaptive';
import { standardDark, withThemeCssVariablesFlag } from '@/ui/theme';
import { scaleValue } from '@/ui/styles/scale/static';
// The build pipeline of the package, the one Storybook and Vitest run too.
// eslint-disable-next-line import/no-relative-packages
import { compileScss } from '../../../build/scss';
import { headerMenuOpenAttribute } from './menu/body-lock';

const srcPath = path.resolve(__dirname, '../..');

// `(min-width:1061px)` and `(min-width: 1061px)` are the same query: stylis
// drops the space.
const normalizeMedia = (media: string): string =>
  media.replace(/\s*:\s*/g, ': ').replace(/\s+/g, ' ');

/** Property → value by media query, the later declaration winning. */
type Cascade = Record<string, Record<string, string>>;

/** The cascade of the rules of `selectors`, in their order in `cssText`. */
const readCascade = (cssText: string, selectors: string[]): Cascade => {
  const cascade: Cascade = {};
  postcss.parse(cssText).walkRules((rule) => {
    if (!selectors.includes(rule.selector)) {
      return;
    }
    const parent = rule.parent as postcss.AtRule | postcss.Root;
    const media = parent.type === 'atrule' ? normalizeMedia(parent.params) : '';
    rule.walkDecls(({ prop, value }) => {
      cascade[media] = { ...cascade[media], [prop]: value };
    });
  });
  return cascade;
};

// A theme whose colors are the CSS variables the SCSS modules read.
const theme = withThemeCssVariablesFlag(standardDark);

/** The cascade `adaptive(options)` renders, scaled like the package build. */
const renderAdaptive = (calls: AdaptiveOptions[]): Cascade => {
  const Probe = styled.div.withConfig({ componentId: 'probe' })`
    ${calls.map((options) => adaptive(options))}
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
      [`.${className}`],
    );
    return Object.fromEntries(
      Object.entries(cascade).map(([media, declarations]) => [
        media,
        Object.fromEntries(
          Object.entries(declarations).map(([prop, value]) => [
            prop,
            scaleValue(prop, value),
          ]),
        ),
      ]),
    );
  } finally {
    sheet.seal();
  }
};

interface FormerPart {
  /** The SCSS module, from `components`. */
  module: string;
  /** The classes the part has for these props, in their order. */
  classes: string[];
  /** The adaptive() calls of the former styled part for these props. */
  calls: AdaptiveOptions[];
  /** Queries the part wrote itself, besides those of adaptive(). */
  otherQueries?: string[];
}

const zIndexModal = css`
  z-index: 7;
`;

// The adaptive() calls of the former styled parts, as they were written,
// with the theme values for each branch of their props.
const formerParts: Record<string, FormerPart> = {
  'Header main': {
    module: 'header',
    classes: ['root', 'main'],
    calls: [
      {
        merge: true,
        desktop: css`
          height: 89px;
        `,
        mobile: css`
          height: 70px;
        `,
      },
    ],
  },
  'Header dashboard': {
    module: 'header',
    classes: ['root', 'dashboard'],
    calls: [
      {
        variant: 'dashboard',
        merge: true,
        desktop: css`
          height: 82px;
        `,
        tablet: css`
          height: 76px;
          z-index: 7;
        `,
        mobile: css`
          height: 70px;
        `,
      },
    ],
  },
  'Header admin': {
    module: 'header',
    classes: ['root', 'dashboard', 'admin'],
    calls: [
      {
        variant: 'dashboard',
        merge: true,
        desktop: css`
          height: 82px;
        `,
        tablet: css`
          height: 76px;
          z-index: 7;
        `,
        mobile: css`
          height: 70px;
        `,
      },
      {
        variant: 'dashboard',
        mobile: css`
          padding: 0;
        `,
      },
    ],
  },
  'HeaderContent dashboard': {
    module: 'header',
    classes: ['content', 'content-dashboard'],
    calls: [
      {
        variant: 'dashboard',
        desktop: css`
          border-radius: 17px;
          padding: 0px 26.5px;
        `,
        tablet: css`
          border-radius: 17px;
          padding: 0px 18px;
        `,
        mobile: css`
          padding: 0px 16px;
        `,
      },
    ],
  },
  'HeaderContent admin': {
    module: 'header',
    classes: ['content', 'content-dashboard', 'content-admin'],
    calls: [
      {
        variant: 'dashboard',
        desktop: css`
          border-radius: 17px;
          padding: 0px 26.5px;
        `,
        tablet: css`
          border-radius: 17px;
          padding: 0px 18px;
        `,
        mobile: css`
          padding: 0px 16px;
        `,
      },
      {
        variant: 'dashboard',
        mobile: css`
          border-radius: 18px;
        `,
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
            calls: [
              {
                variant: 'dashboard',
                desktop: css`
                  display: ${screenSize === 'desktop' ? 'flex' : 'none'};
                  justify-content: space-between;
                `,
                tablet: css`
                  display: ${screenSize === 'tablet' ? 'flex' : 'none'};
                  border-radius: 0;
                  padding: 8px;
                  justify-content: space-between;
                  ${zIndexModal}
                `,
                mobile: css`
                  display: ${shownOnMobile ? 'flex' : 'none'};
                  border-radius: 0;
                  padding: 8px;
                  justify-content: space-between;
                  ${zIndexModal}
                `,
              },
            ],
          } satisfies FormerPart,
        ];
      }),
    ),
  ),
  HeaderLeft: {
    module: 'header',
    classes: ['left'],
    calls: [
      {
        variant: 'dashboard',
        tablet: css`
          flex: 1;
        `,
      },
    ],
  },
  HeaderCenter: {
    module: 'header',
    classes: ['center'],
    calls: [
      {
        variant: 'dashboard',
        tablet: css`
          flex: 1;
          justify-content: center;
        `,
      },
    ],
  },
  HeaderRight: {
    module: 'header',
    classes: ['right'],
    calls: [
      {
        variant: 'dashboard',
        tablet: css`
          gap: 8px;
          flex: 1;
          justify-content: end;
        `,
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
          calls: [
            {
              variant,
              tablet: css`
                gap: 38px;
              `,
              mobile: css`
                gap: 30px;
              `,
            },
          ],
        },
      ],
      [
        `HeaderNav ${variant}`,
        {
          module: 'header/nav',
          classes: ['root', 'bar', ...(variant === 'main' ? ['bar-main'] : [])],
          calls: [
            {
              variant,
              merge: true,
              tablet: css`
                display: none;
              `,
            },
          ],
        },
      ],
      [
        `HeaderUser ${variant} in menu`,
        {
          module: 'header/user',
          classes: ['root', 'in-menu', `in-menu-${variant}`],
          calls: [
            {
              variant,
              desktop: css`
                display: none;
              `,
              tablet: css`
                display: none;
              `,
            },
          ],
        },
      ],
      [
        `HeaderUser ${variant}`,
        {
          module: 'header/user',
          classes: ['root', `bar-${variant}`],
          calls: [
            {
              variant,
              mobile: css`
                display: none;
              `,
            },
          ],
        },
      ],
      [
        `HeaderMenuToggleButton ${variant}`,
        {
          module: 'header/menu/toggle-button',
          classes: ['root'],
          calls: [
            {
              variant,
              desktop: css`
                display: none;
              `,
            },
          ],
        },
      ],
    ]),
  ),
  'HeaderMenuContent main': {
    module: 'header/menu',
    classes: ['content', 'content-main'],
    calls: [
      {
        desktop: css`
          display: none;
          height: calc(100vh - 89px);
        `,
        tablet: css`
          height: calc(100vh - 89px);
        `,
        mobile: css`
          height: calc(100vh - 70px);
        `,
      },
    ],
  },
  'HeaderMenuContent dashboard': {
    module: 'header/menu',
    classes: ['content', 'content-dashboard', 'content-not-preset'],
    calls: [
      {
        variant: 'dashboard',
        desktop: css`
          display: none;
          height: calc(100vh - 82px);
        `,
        tablet: css`
          display: none;
          padding: 42px 18px;
          height: calc(100vh - 76px);
        `,
        mobile: css`
          display: none;
          padding: 32px 16px;
          height: calc(100vh - 70px);
        `,
      },
    ],
  },
  // `calc(100vh - -10)`, the height a preset menu had on mobile, is invalid:
  // the browser drops it, the module has no height there.
  'HeaderMenuContent dashboard preset': {
    module: 'header/menu',
    classes: ['content', 'content-dashboard'],
    calls: [
      {
        variant: 'dashboard',
        desktop: css`
          display: none;
          height: calc(100vh - 82px);
        `,
        tablet: css`
          padding: 42px 18px;
          height: calc(100vh - 76px);
        `,
        mobile: css`
          padding: 32px 16px;
        `,
      },
    ],
  },
  FooterMobile: {
    module: 'footer/mobile',
    classes: ['root'],
    // `@supports (-webkit-touch-callout: none)`, the safe area on iOS.
    otherQueries: ['(max-width: 900px)'],
    calls: [
      {
        variant: 'dashboard',
        mobile: css`
          display: flex;
        `,
      },
    ],
  },
};

const compileModule = (module: string) =>
  compileScss(
    path.join(srcPath, 'components', module, 'styles.module.scss'),
    srcPath,
  );

describe('header and footer styles', () => {
  test('the media queries and their rules are those adaptive() rendered', async () => {
    for (const [name, part] of Object.entries(formerParts)) {
      // eslint-disable-next-line no-await-in-loop
      const { css: compiled, classes } = await compileModule(part.module);
      const former = renderAdaptive(part.calls);
      const cascade = readCascade(
        compiled,
        part.classes.map((className) => {
          expect(classes[className], `${name}: .${className}`).toBeDefined();
          return `.${classes[className]}`;
        }),
      );

      expect(Object.keys(former).length, name).toBeGreaterThan(0);
      // Every media query with the same declarations, and no other query.
      Object.entries(former)
        .filter(([media]) => media !== '')
        .forEach(([media, declarations]) => {
          expect(cascade[media], `${name} ${media}`).toEqual(declarations);
        });
      expect(
        Object.keys(cascade).filter((media) => media !== ''),
        name,
      ).toEqual(
        expect.arrayContaining(
          Object.keys(former).filter((media) => media !== ''),
        ),
      );
      expect(
        Object.keys(cascade).filter(
          (media) => media !== '' && !part.otherQueries?.includes(media),
        ).length,
        name,
      ).toBe(Object.keys(former).filter((media) => media !== '').length);
      // `merge: true` renders the desktop style without a query.
      expect(cascade[''] ?? {}, name).toMatchObject(former[''] ?? {});
    }
  });

  test('an open menu locks the page scroll like the global style did', async () => {
    const { css: compiled } = await compileModule('header/menu');
    const rules: Record<string, string[]> = {};
    postcss.parse(compiled).walkRules((rule) => {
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
