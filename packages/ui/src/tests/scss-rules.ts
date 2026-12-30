import path from 'path';
import postcss from 'postcss';
// The build pipeline of the package, the one Storybook and Vitest run too.
// eslint-disable-next-line import/no-relative-packages
import { compileScss } from '../../build/scss';
import { AdaptiveOptions, getAdaptiveRanges } from './adaptive';

// Not in the index of the test helpers: it compiles SCSS, for tests of
// `@vitest-environment node`.

const srcPath = path.resolve(__dirname, '..');

export interface ScssRule {
  /** The media query, `''` outside of one. */
  media: string;
  /** One selector: a rule with a list gives one of these per selector. */
  selector: string;
  /** `property: value`, in order. */
  declarations: string[];
}

export const normalizeCss = (value: string): string =>
  value.replace(/\s*([:>~,])\s*/g, '$1').replace(/\s+/g, ' ');

/** The rules of a compiled `styles.module.scss`, in the order of the CSS. */
export const readScssRules = async (folder: string): Promise<ScssRule[]> => {
  const { css: cssText } = await compileScss(
    path.join(srcPath, folder, 'styles.module.scss'),
    srcPath,
  );
  const rules: ScssRule[] = [];
  postcss.parse(cssText).walkRules((rule) => {
    const parent = rule.parent as postcss.AtRule | postcss.Root;
    if (parent.type === 'atrule' && parent.name === 'keyframes') {
      return;
    }
    const declarations: string[] = [];
    rule.each((node) => {
      if (node.type === 'decl') {
        declarations.push(
          `${node.prop}: ${node.value}${node.important ? ' !important' : ''}`,
        );
      }
    });
    rule.selectors.forEach((selector) =>
      rules.push({
        media: parent.type === 'atrule' ? normalizeCss(parent.params) : '',
        selector: normalizeCss(selector),
        declarations,
      }),
    );
  });
  return rules;
};

/**
 * The values a property gets from the rules with these selectors, in the
 * order of the CSS: on a phone every media query applies, the last one wins.
 */
export const readValues = (
  rules: ScssRule[],
  selectors: string[],
  property: string,
): string[] =>
  rules
    .filter(({ selector }) => selectors.includes(selector))
    .flatMap(({ declarations }) => declarations)
    .filter((declaration) => declaration.startsWith(`${property}: `))
    .map((declaration) => declaration.slice(property.length + 2));

/** The media queries of these ranges, in order. */
export const getAdaptiveQueries = (
  ranges: Exclude<keyof AdaptiveOptions, 'variant' | 'merge'>[],
  options: Pick<AdaptiveOptions, 'variant' | 'merge'> = {},
): string[] =>
  getAdaptiveRanges({
    ...options,
    ...Object.fromEntries(ranges.map((range) => [range, 'opacity: 1;'])),
  }).flatMap(([media]) => (media ? [normalizeCss(media)] : []));
