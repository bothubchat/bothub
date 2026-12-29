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
import { standardDark, themeVar, withThemeCssVariablesFlag } from '@/ui/theme';
import { scaleValue } from '@/ui/styles/scale/static';
// The build pipeline of the package, the one Storybook and Vitest run too.
// eslint-disable-next-line import/no-relative-packages
import { compileScss } from '../../../build/scss';

const srcPath = path.resolve(__dirname, '../..');

interface Rule {
  media: string;
  declarations: [string, string, boolean][];
}

// `(min-width:1061px)` and `(min-width: 1061px)` are the same query: stylis
// drops the space.
const normalizeMedia = (media: string): string =>
  media.replace(/\s*:\s*/g, ': ').replace(/\s+/g, ' ');

/** The rules of `selector`, in order, with the media query of each. */
const readRules = (cssText: string, selector: string): Rule[] => {
  const rules: Rule[] = [];
  postcss.parse(cssText).walkRules(selector, (rule) => {
    const parent = rule.parent as postcss.AtRule | postcss.Root;
    rules.push({
      media: parent.type === 'atrule' ? normalizeMedia(parent.params) : '',
      declarations: (rule.nodes ?? [])
        .filter((node): node is postcss.Declaration => node.type === 'decl')
        .map(({ prop, value, important }) => [prop, value, important]),
    });
  });
  return rules;
};

// A theme whose colors are the CSS variables the SCSS module reads.
const theme = withThemeCssVariablesFlag(standardDark);

/** The CSS `adaptive(options)` renders, scaled like the package build. */
const renderAdaptive = (options: AdaptiveOptions): Rule[] => {
  const Probe = styled.div.withConfig({ componentId: 'probe' })`
    ${adaptive(options)}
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
    const cssText = sheet.getStyleTags().replace(/<style[^>]*>|<\/style>/g, '');

    return readRules(cssText, `.${className}`)
      .map(({ media, declarations }) => ({
        media,
        declarations: declarations.map(
          ([prop, value, important]): [string, string, boolean] => [
            prop,
            scaleValue(prop, value),
            important,
          ],
        ),
      }))
      .filter(({ declarations }) => declarations.length > 0);
  } finally {
    sheet.seal();
  }
};

// The adaptive() calls of the former styled parts, as they were written.
const border = css`
  border-bottom: 1px solid
    ${({ theme }) => themeVar(theme, 'colors.grayScale.gray3')};
`;
const formerAdaptiveCalls: Record<string, AdaptiveOptions> = {
  rounded: {
    variant: 'dashboard',
    desktop: css`
      border-radius: 18px;
    `,
    tablet: css`
      border-radius: 18px;
    `,
  },
  rectangular: {
    variant: 'dashboard',
    tablet: css`
      border-radius: 18px;
    `,
  },
  head: {
    desktop: css`
      border: none;
    `,
    tablet: border,
    mobile: border,
  },
  'head-toolbar': {
    variant: 'dashboard',
    desktop: css`
      padding: 24px 28px;
    `,
    tablet: css`
      padding: 24px;
    `,
    mobile: css`
      padding: 18px 16px;
    `,
  },
  'head-no-toolbar': {
    variant: 'dashboard',
    desktop: css`
      padding: 30px 28px 12px;
    `,
    tablet: css`
      padding: 24px 24px 12px;
    `,
    mobile: css`
      padding: 18px 16px 12px;
    `,
  },
  body: {
    variant: 'dashboard',
    merge: true,
    desktop: css`
      padding: 28px 0px;
    `,
    tablet: css`
      padding: 24px 0px;
    `,
  },
  content: {
    variant: 'dashboard',
    desktop: css`
      padding: 0px 28px;
    `,
    tablet: css`
      padding: 0px 24px;
    `,
    mobile: css`
      padding: 0px 16px;
    `,
  },
  'content-head': {
    variant: 'dashboard',
    merge: true,
    desktop: css`
      padding-top: 28px !important;
    `,
    tablet: css`
      padding-top: 24px !important;
    `,
  },
};

describe('block styles', () => {
  test('the media queries and their rules are those adaptive() rendered', async () => {
    const { css: compiled, classes } = await compileScss(
      path.join(srcPath, 'components/block/styles.module.scss'),
      srcPath,
    );

    Object.entries(formerAdaptiveCalls).forEach(([name, options]) => {
      const former = renderAdaptive(options);
      const rules = readRules(compiled, `.${classes[name]}`);
      const mediaRules = rules.filter(({ media }) => media !== '');
      const [baseRule] = rules.filter(({ media }) => media === '');

      expect(former.length, name).toBeGreaterThan(0);
      // Every media query in the same order, with the same declarations.
      expect(mediaRules, name).toEqual(
        former.filter(({ media }) => media !== ''),
      );
      // `merge: true` renders the desktop style without a query, in the
      // class's own rule.
      former
        .filter(({ media }) => media === '')
        .forEach(({ declarations }) => {
          expect(baseRule.declarations, name).toEqual(
            expect.arrayContaining(declarations),
          );
        });
    });
  });

  test('the queries are the bh.* mixins of adaptive()', async () => {
    const { css: compiled } = await compileScss(
      path.join(srcPath, 'components/block/styles.module.scss'),
      srcPath,
    );
    const queries = new Set<string>();
    postcss.parse(compiled).walkAtRules('media', ({ params }) => {
      queries.add(normalizeMedia(params));
    });

    expect([...queries].sort()).toEqual([
      '(max-width: 1060px)',
      '(max-width: 550px)',
      '(max-width: 600px)',
      '(min-width: 1061px)',
      '(min-width: 551px) and (max-width: 1060px)',
      '(min-width: 601px) and (max-width: 1060px)',
    ]);
  });
});
