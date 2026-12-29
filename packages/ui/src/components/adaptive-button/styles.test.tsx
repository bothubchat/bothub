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
import { standardDark } from '@/ui/theme';
// The build pipeline of the package, the one Storybook and Vitest run too.
// eslint-disable-next-line import/no-relative-packages
import { compileScss } from '../../../build/scss';

const srcPath = path.resolve(__dirname, '../..');

// `(min-width:1061px)` and `(min-width: 1061px)` are the same query: stylis
// drops the space.
const normalizeMedia = (media: string): string =>
  media.replace(/\s*:\s*/g, ': ').replace(/\s+/g, ' ');

/** The media queries `adaptive(options)` renders, in order. */
const renderAdaptiveQueries = (options: AdaptiveOptions): string[] => {
  const Probe = styled.div.withConfig({ componentId: 'probe' })`
    ${adaptive(options)}
  `;
  const sheet = new ServerStyleSheet();
  try {
    renderToString(
      sheet.collectStyles(
        <ThemeProvider theme={standardDark}>
          <Probe />
        </ThemeProvider>,
      ),
    );
    const queries: string[] = [];
    postcss
      .parse(sheet.getStyleTags().replace(/<style[^>]*>|<\/style>/g, ''))
      .walkAtRules('media', ({ params }) => {
        queries.push(normalizeMedia(params));
      });
    return queries;
  } finally {
    sheet.seal();
  }
};

const queriesOf = (cssText: string, className: string): string[] => {
  const queries: string[] = [];
  postcss.parse(cssText).walkAtRules('media', (rule) => {
    if (
      rule.nodes?.some(
        (node) =>
          node.type === 'rule' &&
          new RegExp(`^\\.${className}(?![\\w-])`).test(node.selector),
      )
    ) {
      queries.push(normalizeMedia(rule.params));
    }
  });
  return queries;
};

describe('adaptive button styles', () => {
  test('the media queries are those adaptive() rendered', async () => {
    const { css: compiled, classes } = await compileScss(
      path.join(srcPath, 'components/adaptive-button/styles.module.scss'),
      srcPath,
    );
    const mobile = renderAdaptiveQueries({
      mobile: css`
        padding: 10px;
      `,
    });
    const tooltip = renderAdaptiveQueries({
      desktop: css`
        display: none;
      `,
      tablet: css`
        display: none;
      `,
    });

    ['root', 'icon-small', 'icon-md', 'flat'].forEach((name) => {
      expect(queriesOf(compiled, classes[name]), name).toEqual(mobile);
    });
    expect(queriesOf(compiled, classes.tooltip)).toEqual(tooltip);
    // The label of a Button, a selector of the former `${ButtonText}`
    expect(compiled).toContain(`.${classes.root} .bh-button__label`);
  });
});
