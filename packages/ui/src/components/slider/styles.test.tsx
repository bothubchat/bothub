import path from 'path';
import postcss from 'postcss';
import { describe, test, expect, afterEach, beforeEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import { customRender } from '@/ui/tests';
import { scaleValue } from '@/ui/styles/scale/static';
import { standardDark, standardLight } from '@/ui/theme';
import { Slider } from './index';
import classes from './styles.module.scss';

const compileModule = async () => {
  const { compileScss } = await import('../../../build/scss');
  const { css: cssText } = await compileScss(
    path.join(__dirname, 'styles.module.scss'),
    path.resolve(__dirname, '../..'),
  );
  return cssText;
};

const Boxes = () => (
  <>
    <div>One</div>
    <div>Two</div>
  </>
);

describe('Slider classes', () => {
  beforeEach(() => {
    // jsdom has no ResizeObserver, the slider and its scrollbar need it
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}

        unobserve() {}

        disconnect() {}
      },
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  test('the classes are those of the SCSS module', () => {
    expect(Object.entries(classes)).toEqual(
      Object.keys(classes).map((name) => [
        name,
        name === 'root' ? 'bh-slider' : `bh-slider__${name}`,
      ]),
    );
  });

  test('renders the root, the arrows and the scrolling element with their classes', () => {
    const { container } = customRender(
      <Slider>
        <Boxes />
      </Slider>,
    );
    const root = container.firstElementChild as HTMLElement;
    const [left, wrapper, right] = Array.from(root.children) as HTMLElement[];

    expect(root.className).toBe('bh-slider');
    expect(root).not.toHaveAttribute('style');
    // Nothing to scroll in jsdom: both arrows are hidden.
    expect(left.className).toBe(
      'bh-slider__arrow bh-slider__left bh-slider__md bh-slider__hidden',
    );
    expect(left.getAttribute('data-test')).toBe('slider-left-arrow');
    expect(right.className).toBe(
      'bh-slider__arrow bh-slider__right bh-slider__md bh-slider__hidden',
    );
    expect(right.getAttribute('data-test')).toBe('slider-right-arrow');
    expect(wrapper).toHaveClass(
      'bh-scrollbar',
      'bh-slider__wrapper',
      'bh-slider__gap-10',
    );
    expect(wrapper.textContent).toBe('OneTwo');

    const button = left.firstElementChild as HTMLButtonElement;
    expect(button.tagName).toBe('BUTTON');
    expect(button.getAttribute('type')).toBe('button');
    expect(button.className).toBe('bh-slider__icon-container');
    expect(button).toBeDisabled();
    expect(button.querySelector('svg')).not.toBeNull();
  });

  test('arrowsSize is a class of the arrows', () => {
    const { container } = customRender(
      <Slider arrowsSize="sm">
        <Boxes />
      </Slider>,
    );

    container
      .querySelectorAll('[data-test$="-arrow"]')
      .forEach((arrow) => expect(arrow).toHaveClass('bh-slider__sm'));
  });

  test('a common gap is a class, other gaps are scaled inline on the root', () => {
    const { container } = customRender(
      <>
        <Slider gap={20}>
          <Boxes />
        </Slider>
        <Slider gap={13}>
          <Boxes />
        </Slider>
      </>,
    );
    const [common, custom] = Array.from(container.children) as HTMLElement[];

    expect(common).not.toHaveAttribute('style');
    expect(common.children[1]).toHaveClass('bh-slider__gap-20');
    expect(custom.children[1]).toHaveClass('bh-slider__gap-custom');
    expect(custom.style.getPropertyValue('--bothub-slider-gap')).toBe(
      scaleValue('gap', '13px'),
    );
  });

  test('the gap classes are scaled like the inline gaps', async () => {
    const gaps: Record<string, string> = {};
    postcss.parse(await compileModule()).walkRules(/gap-\d+$/, (rule) => {
      rule.walkDecls('gap', ({ value }) => {
        gaps[rule.selector] = value;
      });
    });

    expect(Object.keys(gaps)).toHaveLength(4);
    Object.entries(gaps).forEach(([selector, value]) => {
      const gap = selector.replace('.bh-slider__gap-', '');
      expect(value).toBe(scaleValue('gap', `${gap}px`));
    });
  });

  test('the arrow stroke is gray in the light mode only', async () => {
    expect(standardLight.tokens.sliderArrowStroke).toBe(
      standardLight.colors.grayScale.gray1,
    );
    expect(standardDark.tokens.sliderArrowStroke).toBe('currentColor');
    expect(await compileModule()).toContain(
      'stroke: var(--bothub-tokens-slider-arrow-stroke)',
    );
  });

  test('the arrow buttons keep their appearance reset after resets like normalize.css', async () => {
    const declarations: string[] = [];
    postcss
      .parse(await compileModule())
      .walkRules('button.bh-slider__icon-container', (rule) => {
        rule.walkDecls(({ prop, value }) => {
          declarations.push(`${prop}: ${value}`);
        });
      });

    expect(declarations).toEqual([
      '-webkit-appearance: none',
      'appearance: none',
    ]);
  });
});
