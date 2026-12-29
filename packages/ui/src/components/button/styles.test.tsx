// @vitest-environment node
import path from 'path';
import postcss from 'postcss';
import { describe, expect, test } from 'vitest';
// The build pipeline of the package, the one Storybook and Vitest run too.
// eslint-disable-next-line import/no-relative-packages
import { compileScss } from '../../../build/scss';

const srcPath = path.resolve(__dirname, '../..');

const compileButton = () =>
  compileScss(
    path.join(srcPath, 'components/button/styles.module.scss'),
    srcPath,
  );

describe('button styles', () => {
  test('every rule has the specificity of the styled component', async () => {
    const { css } = await compileButton();
    const shapes = new Set<string>();
    postcss.parse(css).walkRules((rule) => {
      if (rule.parent?.type === 'atrule') {
        return;
      }
      rule.selectors.forEach((selector) =>
        shapes.add(
          selector
            .replace(/^\.bh-button(__[a-z0-9-]+)?/, '&')
            .replace('.bh-button__label', '.LABEL'),
        ),
      );
    });

    // One class with the pseudo-classes and descendants of the template
    // (`&:hover ${ButtonText}`), so styled(Button) overrides win as before.
    expect([...shapes].sort()).toEqual(
      [
        '&',
        '& svg path',
        '&:active',
        '&:active .LABEL',
        '&:active svg path',
        '&:hover',
        '&:hover .LABEL',
        '&:hover svg path',
      ].sort(),
    );
  });

  test('the classes that win come later', async () => {
    const { css } = await compileButton();
    const order: string[] = [];
    postcss.parse(css).walkRules((rule) => {
      rule.selectors.forEach((selector) => {
        const name = /^\.(bh-button[\w-]*)/.exec(selector)?.[1];
        if (name && !order.includes(name)) {
          order.push(name);
        }
      });
    });
    const before = (first: string, second: string) =>
      expect(
        order.indexOf(`bh-button__${first}`),
        `${first} before ${second}`,
      ).toBeLessThan(order.indexOf(`bh-button__${second}`));

    expect(order[0]).toBe('bh-button');
    // `color` over the disabled or skeleton background
    ['primary', 'primary-transparent', 'primary-outline', 'success'].forEach(
      (variant) => before(`${variant}-inactive`, 'colored'),
    );
    ['primary', 'primary-outline', 'gradient', 'secondary', 'success'].forEach(
      (variant) => before(`${variant}-interactive`, 'colored-interactive'),
    );
    // The cursor: disabled over skeleton over help
    before('help', 'skeleton');
    before('skeleton', 'disabled');
    ['small', 'small-icon', 'md', 'md-icon'].forEach((size) =>
      before(size, 'rounded'),
    );
    before('text-icon', 'text-icon-fill');
    ['label-md', 'label-primary', 'label-primary-outline'].forEach((label) =>
      before(label, 'label-disabled'),
    );
  });

  test('box-shadow keyframes per variant read the theme variables', async () => {
    const { css, classes } = await compileButton();
    const keyframes: Record<string, string> = {};
    postcss.parse(css).walkAtRules('keyframes', (rule) => {
      keyframes[rule.params] = (rule.nodes ?? []).join('');
    });

    expect(Object.keys(keyframes).sort()).toEqual(
      [
        'gradient-box-shadow',
        'gradient-reverse-box-shadow',
        'outline-box-shadow',
        'outline-reverse-box-shadow',
        'secondary-box-shadow',
        'secondary-reverse-box-shadow',
      ]
        .map((name) => classes[name])
        .sort(),
    );
    expect(keyframes[classes['outline-box-shadow']]).toContain(
      '0px 0px 0px 1px var(--bothub-colors-accent-primary) inset',
    );
    expect(keyframes[classes['secondary-reverse-box-shadow']]).toContain(
      '0px 0px 0px 1px var(--bothub-colors-gray-scale-gray2) inset',
    );
    // A gradient is no shadow color: the browser dropped those frames.
    expect(keyframes[classes['gradient-box-shadow']]).not.toContain('gradient');
    expect(keyframes[classes['gradient-box-shadow']]).not.toMatch(/\b0%/);
    expect(keyframes[classes['gradient-reverse-box-shadow']]).not.toMatch(
      /100%/,
    );
  });
});
