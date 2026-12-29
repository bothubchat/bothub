import path from 'path';
import postcss from 'postcss';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet, styled, ThemeProvider } from 'styled-components';
import { adaptive, AdaptiveOptions } from '@/ui/adaptive';
import { scaleValue } from '@/ui/styles/scale/static';
import { standardDark, withThemeCssVariablesFlag } from '@/ui/theme';
// The build pipeline of the package, the one Storybook and Vitest run too.
// eslint-disable-next-line import/no-relative-packages
import { CompiledScss, compileScss } from '../../build/scss';

// For tests of the compiled CSS, in the Node environment
// (`@vitest-environment node`). Not exported from `@/ui/tests`: Sass is only
// loaded by the tests that need it.

const srcPath = path.resolve(__dirname, '..');

/** Compiles `components/<folder>/styles.module.scss` as the build does. */
export const compileComponentStyles = (folder: string): Promise<CompiledScss> =>
  compileScss(
    path.join(srcPath, 'components', folder, 'styles.module.scss'),
    srcPath,
  );

export interface CssRule {
  /** The condition of the at-rule around it, '' without one. */
  media: string;
  declarations: [property: string, value: string][];
}

// `(min-width:1061px)` and `(min-width: 1061px)` are the same query: stylis
// drops the space.
const normalizeMedia = (media: string): string =>
  media.replace(/\s*:\s*/g, ': ').replace(/\s+/g, ' ');

/** The rules of exactly this selector, in the order of the CSS. */
export const readRules = (cssText: string, selector: string): CssRule[] => {
  const rules: CssRule[] = [];
  postcss.parse(cssText).walkRules(selector, (rule) => {
    const parent = rule.parent as postcss.AtRule | postcss.Root;
    rules.push({
      media: parent.type === 'atrule' ? normalizeMedia(parent.params) : '',
      declarations: (rule.nodes ?? [])
        .filter((node): node is postcss.Declaration => node.type === 'decl')
        .map(({ prop, value, important }) => [
          prop,
          important ? `${value} !important` : value,
        ]),
    });
  });
  return rules;
};

/** The rules in the media queries of this selector. */
export const readMediaRules = (cssText: string, selector: string): CssRule[] =>
  readRules(cssText, selector).filter(({ media }) => media !== '');

/**
 * The rules in media queries `adaptive(options)` renders in a styled
 * component, scaled like the package build.
 */
export const renderAdaptiveMediaRules = (
  options: AdaptiveOptions,
): CssRule[] => {
  const Probe = styled.div.withConfig({ componentId: 'probe' })`
    ${adaptive(options)}
  `;
  const sheet = new ServerStyleSheet();
  try {
    const html = renderToString(
      sheet.collectStyles(
        // Colors as the CSS variables the SCSS modules read.
        <ThemeProvider theme={withThemeCssVariablesFlag(standardDark)}>
          <Probe />
        </ThemeProvider>,
      ),
    );
    const className = /class="probe ([^"]+)"/.exec(html)?.[1];
    const cssText = sheet.getStyleTags().replace(/<style[^>]*>|<\/style>/g, '');

    return readMediaRules(cssText, `.${className}`).map(
      ({ media, declarations }) => ({
        media,
        declarations: declarations.map(([prop, value]) => [
          prop,
          scaleValue(prop, value),
        ]),
      }),
    );
  } finally {
    sheet.seal();
  }
};
