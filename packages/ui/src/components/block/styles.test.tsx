// @vitest-environment node
import postcss from 'postcss';
import { describe, expect, test } from 'vitest';
import { themeVar } from '@/ui/theme';
import { AdaptiveOptions } from '@/ui/tests/adaptive';
import {
  compileComponentStyles,
  getAdaptiveRules,
  readRules,
} from '@/ui/tests/compiled-styles';

const border = `border-bottom: 1px solid ${themeVar('colors.grayScale.gray3')};`;

// The rules of each width, by class.
const ranges: Record<string, AdaptiveOptions> = {
  rounded: {
    variant: 'dashboard',
    desktop: 'border-radius: 18px;',
    tablet: 'border-radius: 18px;',
  },
  rectangular: {
    variant: 'dashboard',
    tablet: 'border-radius: 18px;',
  },
  head: {
    desktop: 'border: none;',
    tablet: border,
    mobile: border,
  },
  'head-toolbar': {
    variant: 'dashboard',
    desktop: 'padding: 24px 28px;',
    tablet: 'padding: 24px;',
    mobile: 'padding: 18px 16px;',
  },
  'head-no-toolbar': {
    variant: 'dashboard',
    desktop: 'padding: 30px 28px 12px;',
    tablet: 'padding: 24px 24px 12px;',
    mobile: 'padding: 18px 16px 12px;',
  },
  body: {
    variant: 'dashboard',
    merge: true,
    desktop: 'padding: 28px 0px;',
    tablet: 'padding: 24px 0px;',
  },
  content: {
    variant: 'dashboard',
    desktop: 'padding: 0px 28px;',
    tablet: 'padding: 0px 24px;',
    mobile: 'padding: 0px 16px;',
  },
  'content-head': {
    variant: 'dashboard',
    merge: true,
    desktop: 'padding-top: 28px !important;',
    tablet: 'padding-top: 24px !important;',
  },
};

describe('block styles', () => {
  test('the rules of every width are in its media query', async () => {
    const { css, classes } = await compileComponentStyles('block');

    Object.entries(ranges).forEach(([name, options]) => {
      const expected = getAdaptiveRules(options);
      const rules = readRules(css, `.${classes[name]}`);
      const [baseRule] = rules.filter(({ media }) => media === '');

      // Every media query in the same order, with the same declarations.
      expect(
        rules.filter(({ media }) => media !== ''),
        name,
      ).toEqual(expected.filter(({ media }) => media !== ''));
      // With `merge` the desktop style is in the class's own rule.
      expected
        .filter(({ media }) => media === '')
        .forEach(({ declarations }) => {
          expect(baseRule.declarations, name).toEqual(
            expect.arrayContaining(declarations),
          );
        });
    });
  });

  test('has no other media queries', async () => {
    const { css } = await compileComponentStyles('block');
    const queries = new Set<string>();
    postcss.parse(css).walkAtRules('media', ({ params }) => {
      queries.add(params);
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
