// @vitest-environment node
import path from 'path';
import postcss from 'postcss';
import { describe, expect, test } from 'vitest';
// The build pipeline of the package, the one Storybook and Vitest run too.
// eslint-disable-next-line import/no-relative-packages
import { compileScss } from '../../../build/scss';

const srcPath = path.resolve(__dirname, '../..');

/** Selector → declarations of every rule, in order. */
const readRules = async (): Promise<[string, string][]> => {
  const { css } = await compileScss(
    path.join(__dirname, 'styles.module.scss'),
    srcPath,
  );
  const rules: [string, string][] = [];
  postcss.parse(css).walkRules((rule) => {
    rules.push([
      rule.selector.replace(/\s+/g, ' '),
      rule.nodes
        .map((node) =>
          node.type === 'decl' ? `${node.prop}:${node.value}` : '',
        )
        .join(';'),
    ]);
  });
  return rules;
};

const indexOf = (rules: [string, string][], selector: string): number =>
  rules.findIndex(([ruleSelector]) => ruleSelector === selector);

describe('TextField styles', () => {
  test('hover and focus keep the specificity of a single class', async () => {
    const rules = await readRules();
    const hover = indexOf(
      rules,
      '.bh-text-field__block:where(:hover, :focus-within)',
    );
    // Rules of their own: a browser without `:where` drops a whole list.
    const forced = [
      '.bh-text-field__block-highlighted',
      '.bh-text-field__block-primary-focus',
      '.bh-text-field__block-secondary-focus',
    ].map((selector) => indexOf(rules, selector));

    expect(hover).toBeGreaterThan(-1);
    expect(rules[hover][1]).toBe(
      'border-color:var(--bothub-colors-accent-primary)',
    );
    // The former branches: error, then disabled and skeleton win over it
    expect(indexOf(rules, '.bh-text-field__block-primary')).toBeLessThan(hover);
    expect(Math.min(...forced)).toBeGreaterThan(hover);
    expect(indexOf(rules, '.bh-text-field__block-error')).toBeGreaterThan(
      Math.max(...forced),
    );
    expect(indexOf(rules, '.bh-text-field__block-disabled')).toBeGreaterThan(
      indexOf(rules, '.bh-text-field__block-error'),
    );
    expect(indexOf(rules, '.bh-text-field__block-skeleton')).toBeGreaterThan(
      indexOf(rules, '.bh-text-field__block-disabled'),
    );
  });

  test('the icon fills and the clear button are rules of their own', async () => {
    const rules = await readRules();
    const svgRules = rules.filter(([selector]) => selector.includes('svg'));
    const clearRules = rules.filter(([selector]) =>
      selector.includes('clear-button'),
    );

    expect(svgRules).toEqual([
      [
        '.bh-text-field__block-icons > svg path',
        'fill:var(--bothub-colors-gray-scale-gray1)',
      ],
      [
        '.bh-text-field__block-icons:where(:focus-within) > svg path',
        'fill:var(--bothub-tokens-field-focus-icon)',
      ],
      [
        '.bh-text-field__block-icons-focus > svg path',
        'fill:var(--bothub-tokens-field-focus-icon)',
      ],
    ]);
    // Plain selectors: without `:where` the button would never show.
    expect(clearRules).toEqual([
      [
        '.bh-text-field__block .bh-text-field__clear-button',
        'visibility:hidden',
      ],
      [
        '.bh-text-field__block-clear-shown .bh-text-field__clear-button',
        'visibility:visible',
      ],
      [
        '.bh-text-field__block-clearable:hover .bh-text-field__clear-button, .bh-text-field__block-clearable:focus-within .bh-text-field__clear-button',
        'visibility:visible',
      ],
    ]);
  });

  test('the autofill colors stay', async () => {
    const rules = await readRules();
    const autofill = rules.filter(([selector]) =>
      selector.includes(':-webkit-autofill'),
    );

    expect(autofill).toHaveLength(2);
    autofill.forEach(([, declarations]) => {
      expect(declarations).toContain(
        '-webkit-text-fill-color:var(--bothub-colors-base-white)',
      );
      expect(declarations).toMatch(
        /box-shadow:0 0 0 calc\(.* \* 100px\) var\(--bothub-tokens-surface-elevated\) inset/,
      );
    });
  });
});
