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
import { adaptive } from '@/ui/adaptive';
import { standardDark } from '@/ui/theme';
import { scaleValue } from '@/ui/styles/scale/static';
// The build pipeline of the package, the one Storybook and Vitest run too.
// eslint-disable-next-line import/no-relative-packages
import { compileScss } from '../../../build/scss';

const srcPath = path.resolve(__dirname, '../..');

type Rule = [media: string, declarations: string[]];

// `(max-width:1060px)` and `(max-width: 1060px)` are the same query: stylis
// drops the space.
const normalizeMedia = (media: string): string =>
  media.replace(/\s*:\s*/g, ': ').replace(/\s+/g, ' ');

const readRules = (cssText: string, selector: string, scale = false) => {
  const rules: Rule[] = [];
  postcss.parse(cssText).walkRules(selector, (rule) => {
    const parent = rule.parent as postcss.AtRule | postcss.Root;
    rules.push([
      parent.type === 'atrule' ? normalizeMedia(parent.params) : '',
      (rule.nodes ?? [])
        .filter((node): node is postcss.Declaration => node.type === 'decl')
        .map(
          ({ prop, value }) =>
            `${prop}: ${scale ? scaleValue(prop, value) : value}`,
        ),
    ]);
  });
  return rules;
};

describe('range field styles', () => {
  test('the thumb sizes are those of the former adaptive() call', async () => {
    const Probe = styled.span.withConfig({ componentId: 'probe' })`
      ${adaptive({
        merge: true,
        desktop: css`
          width: 16px;
          height: 16px;
        `,
        tablet: css`
          width: 20px;
          height: 20px;
        `,
      })}
    `;
    const sheet = new ServerStyleSheet();
    let former: Rule[];
    try {
      const html = renderToString(
        sheet.collectStyles(
          <ThemeProvider theme={standardDark}>
            <Probe />
          </ThemeProvider>,
        ),
      );
      const className = /class="probe ([^"]+)"/.exec(html)?.[1];
      former = readRules(
        sheet.getStyleTags().replace(/<style[^>]*>|<\/style>/g, ''),
        `.${className}`,
        true,
      );
    } finally {
      sheet.seal();
    }

    const { css: compiled, classes } = await compileScss(
      path.join(__dirname, 'styles.module.scss'),
      srcPath,
    );
    const [base, ...media] = readRules(compiled, `.${classes.thumb}`);

    expect(media).toEqual(former.filter(([query]) => query !== ''));
    former
      .filter(([query]) => query === '')
      .forEach(([, declarations]) =>
        expect(base[1]).toEqual(expect.arrayContaining(declarations)),
      );
  });

  test('the track rules select the class RangeField gives the track', async () => {
    const { css: compiled, classes } = await compileScss(
      path.join(__dirname, 'styles.module.scss'),
      srcPath,
    );

    expect(readRules(compiled, `.${classes.range} .custom-track`)).toHaveLength(
      1,
    );
    expect(
      readRules(compiled, `.${classes['range-disabled']} .custom-track`),
    ).toEqual([['', ['background: var(--bothub-colors-gray-scale-gray1)']]]);
  });
});
