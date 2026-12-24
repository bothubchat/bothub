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

// `(hover:none)` and `(hover: none)` are the same query: stylis drops the
// space.
const normalizeMedia = (media: string): string =>
  media.replace(/\s*:\s*/g, ': ').replace(/\s+/g, ' ');

/** The media query `adaptive({ touch })` renders. */
const renderTouchQuery = (): string => {
  const Probe = styled.div.withConfig({ componentId: 'probe' })`
    ${adaptive({
      touch: css`
        display: none;
      `,
    })}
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
    return queries[0];
  } finally {
    sheet.seal();
  }
};

/** Declarations of the rules with this selector, media query first. */
const readRules = (cssText: string, selector: string): string[] => {
  const rules: string[] = [];
  postcss.parse(cssText).walkRules(selector, (rule) => {
    const parent = rule.parent as postcss.AtRule | postcss.Root;
    const media = parent.type === 'atrule' ? normalizeMedia(parent.params) : '';
    rule.walkDecls(({ prop, value }) => {
      rules.push(`${media}${media && ' '}${prop}: ${value}`);
    });
  });
  return rules;
};

const compile = (file: string) =>
  compileScss(path.join(srcPath, 'components/scrollbar', file), srcPath);

describe('scrollbar styles', () => {
  test('no scrollbar on a touch screen: the query of adaptive()', async () => {
    const touch = renderTouchQuery();
    const scrollbar = await compile('styles.module.scss');
    const shadow = await compile('shadow/styles.module.scss');

    expect(touch).toBe('only screen and (hover: none) and (pointer: coarse)');
    expect(
      readRules(
        scrollbar.css,
        `.${scrollbar.classes.enabled}::-webkit-scrollbar`,
      ),
    ).toEqual([
      'width: var(--bothub-scrollbar-size)',
      'height: var(--bothub-scrollbar-size)',
      'background: var(--bothub-colors-gray-scale-gray4)',
      `${touch} display: none`,
    ]);
    expect(readRules(shadow.css, `.${shadow.classes.vertical}`)).toEqual([
      'height: calc(100% - var(--bothub-scrollbar-size))',
      `${touch} height: 100%`,
    ]);
    expect(readRules(shadow.css, `.${shadow.classes.horizontal}`)).toEqual([
      'width: calc(100% - var(--bothub-scrollbar-size))',
      `${touch} width: 100%`,
    ]);
  });

  test('the size classes are scaled like the px the styled component had', async () => {
    const scrollbar = await compile('styles.module.scss');
    const shadow = await compile('shadow/styles.module.scss');

    expect(readRules(scrollbar.css, `.${scrollbar.classes['size-5']}`)).toEqual(
      [
        `--bothub-scrollbar-size: ${scaleValue('width', '5px')}`,
        `--bothub-scrollbar-radius: ${scaleValue('border-radius', '2.5px')}`,
      ],
    );
    expect(readRules(scrollbar.css, `.${scrollbar.classes['size-6']}`)).toEqual(
      [
        `--bothub-scrollbar-size: ${scaleValue('width', '6px')}`,
        `--bothub-scrollbar-radius: ${scaleValue('border-radius', '3px')}`,
      ],
    );
    expect(readRules(scrollbar.css, `.${scrollbar.classes['size-0']}`)).toEqual(
      ['--bothub-scrollbar-size: 0px', '--bothub-scrollbar-radius: 0px'],
    );
    expect(readRules(shadow.css, `.${shadow.classes['size-6']}`)).toEqual([
      `--bothub-scrollbar-size: ${scaleValue('width', '6px')}`,
    ]);
    expect(
      readRules(
        scrollbar.css,
        `.${scrollbar.classes.secondary}::-webkit-scrollbar-thumb`,
      ),
    ).toEqual(['border-radius: var(--bothub-scrollbar-radius)']);
  });
});
