import React from 'react';
import path from 'path';
import postcss from 'postcss';
import { describe, test, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { css, ServerStyleSheet, styled } from 'styled-components';
import { customRender } from '@/ui/tests';
import { scaleValue } from '@/ui/styles/scale/static';
import { CloseIcon } from '@/ui/icons';
import {
  Checkbox,
  CheckboxBlock,
  CheckboxBlockSkeleton,
  CheckboxCheckedIcon,
  CheckboxInput,
  CheckboxLabel,
  CheckboxStyled,
} from './index';
import classes from './styles.module.scss';

const compileModule = async () => {
  const { compileScss } = await import('../../../build/scss');
  const { css: cssText } = await compileScss(
    path.join(__dirname, 'styles.module.scss'),
    path.resolve(__dirname, '../..'),
  );
  return cssText;
};

describe('Checkbox', () => {
  afterEach(() => {
    cleanup();
  });

  test('the classes are those of the SCSS module', () => {
    expect(classes).toEqual({
      root: 'bh-checkbox',
      'prevent-scroll': 'bh-checkbox__prevent-scroll',
      'display-flex': 'bh-checkbox__display-flex',
      disabled: 'bh-checkbox__disabled',
      'full-width': 'bh-checkbox__full-width',
      'row-reverse': 'bh-checkbox__row-reverse',
      block: 'bh-checkbox__block',
      skeleton: 'bh-checkbox__skeleton',
      'skeleton-size-16': 'bh-checkbox__skeleton-size-16',
      'skeleton-size-18': 'bh-checkbox__skeleton-size-18',
      'skeleton-size-20': 'bh-checkbox__skeleton-size-20',
      'skeleton-size-24': 'bh-checkbox__skeleton-size-24',
      label: 'bh-checkbox__label',
      icon: 'bh-checkbox__icon',
      input: 'bh-checkbox__input',
      'input-prevent-scroll': 'bh-checkbox__input-prevent-scroll',
    });
  });

  test('renders a label with the input, the block and the icon', () => {
    const { container } = customRender(<Checkbox label="Label" />);
    const root = container.firstElementChild!;
    const [input, block, text] = Array.from(root.children);

    expect(root.tagName).toBe('LABEL');
    expect(root.getAttribute('class')).toBe('bh-checkbox');
    expect(input.tagName).toBe('INPUT');
    expect(input).toHaveAttribute('type', 'checkbox');
    expect(input.getAttribute('class')).toBe('bh-checkbox__input');
    expect(block.tagName).toBe('SPAN');
    expect(block.getAttribute('class')).toBe('bh-checkbox__block');
    expect(block).not.toHaveAttribute('style');
    expect(text).toHaveClass(
      'bh-typography',
      'bh-typography__input-sm',
      'bh-checkbox__label',
    );
    expect(text.textContent).toBe('Label');

    // The default icon: 20px, colored by its class, no inline style.
    const icon = block.querySelector('svg')!;
    expect(icon).toHaveClass(
      'bh-icon',
      'bh-icon__size-20',
      'bh-checkbox__icon',
    );
    expect(icon).not.toHaveAttribute('style');
  });

  test('props are modifier classes of the label and the input', () => {
    const { container } = customRender(
      <Checkbox
        displayFlex
        disabled
        fullWidth
        rowReverse
        preventScrollOnFocus
      />,
    );
    const root = container.firstElementChild!;

    expect(root.getAttribute('class')).toBe(
      'bh-checkbox bh-checkbox__prevent-scroll bh-checkbox__display-flex bh-checkbox__disabled bh-checkbox__full-width bh-checkbox__row-reverse',
    );
    expect(root.querySelector('input')!.getAttribute('class')).toBe(
      'bh-checkbox__input bh-checkbox__input-prevent-scroll',
    );
    expect(root.querySelector('input')).toBeDisabled();
  });

  test('checkedColor is a custom property of the block, checkedIcon its content', () => {
    const { container } = customRender(
      <Checkbox
        checkedColor="red"
        checkedIcon={<CloseIcon data-testid="custom" />}
      />,
    );
    const block = container.querySelector('.bh-checkbox__block') as HTMLElement;

    expect(
      block.style.getPropertyValue('--bothub-checkbox-checked-color'),
    ).toBe('red');
    expect(screen.getByTestId('custom').parentElement).toBe(block);
    expect(block.querySelector('.bh-checkbox__icon')).toBeNull();
  });

  test('the icon follows size', () => {
    const { container } = customRender(<Checkbox size={16} />);

    expect(container.querySelector('svg')).toHaveClass('bh-icon__size-16');
  });

  test('a skeleton of a common size is a class, other sizes are scaled', () => {
    const { container } = customRender(
      <>
        <Checkbox
          skeleton
          label="Label"
        />
        <Checkbox
          skeleton
          size={17}
        />
      </>,
    );
    const [common, other] = Array.from(container.children);

    expect(common.querySelector('input')).toBeNull();
    expect(common.querySelector('.bh-checkbox__block')).toBeNull();
    const skeleton = common.firstElementChild as HTMLElement;
    expect(skeleton.getAttribute('class')).toBe(
      'bh-skeleton bh-skeleton__rounded bh-checkbox__skeleton bh-checkbox__skeleton-size-20',
    );
    expect(skeleton).not.toHaveAttribute('style');
    // The label: a skeleton in the label Typography.
    const label = common.children[1];
    expect(label).toHaveClass('bh-typography__input-sm', 'bh-checkbox__label');
    expect(
      (label.firstElementChild as HTMLElement).style.getPropertyValue(
        '--bothub-skeleton-width',
      ),
    ).toBe('200px');

    const otherSkeleton = other.firstElementChild as HTMLElement;
    expect(otherSkeleton.getAttribute('class')).toBe(
      'bh-skeleton bh-skeleton__rounded bh-checkbox__skeleton',
    );
    expect(
      otherSkeleton.style.getPropertyValue('--bothub-skeleton-width'),
    ).toBe(scaleValue('width', '17px'));
    expect(
      otherSkeleton.style.getPropertyValue('--bothub-skeleton-height'),
    ).toBe(scaleValue('height', '17px'));
  });

  test('a label that is not a string is rendered as it is', () => {
    const { container } = customRender(
      <Checkbox
        label={
          <CheckboxLabel>
            <b data-testid="node">node</b>
          </CheckboxLabel>
        }
      />,
    );
    const label = screen.getByTestId('node').parentElement!;

    expect(label.parentElement).toBe(container.firstElementChild);
    expect(label).toHaveClass('bh-typography__input-sm', 'bh-checkbox__label');
  });

  test('className and the root props go to the label, the rest to the input', () => {
    const ref = React.createRef<HTMLInputElement>();
    const onPointerLeave = vi.fn();
    const { container } = customRender(
      <Checkbox
        ref={ref}
        className="custom"
        style={{ opacity: 0.5 }}
        id="checkbox"
        name="agree"
        dataTest="checkbox"
        onPointerLeave={onPointerLeave}
      />,
    );
    const root = container.firstElementChild!;
    const input = root.querySelector('input')!;

    fireEvent.pointerLeave(root);

    expect(root.getAttribute('class')).toBe('bh-checkbox custom');
    expect(root).toHaveAttribute('data-test', 'checkbox');
    expect(onPointerLeave).toHaveBeenCalledTimes(1);
    expect(ref.current).toBe(input);
    expect(input.style.opacity).toBe('0.5');
    expect(input).toHaveAttribute('id', 'checkbox');
    expect(input).toHaveAttribute('name', 'agree');
  });

  test('calls onChange and onValueChange', () => {
    const onChange = vi.fn();
    const onValueChange = vi.fn();
    customRender(
      <Checkbox
        label="Label"
        onChange={onChange}
        onValueChange={onValueChange}
      />,
    );

    fireEvent.click(screen.getByText('Label'));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenLastCalledWith(true);
    expect(screen.getByRole('checkbox')).toBeChecked();
  });

  test('a styled() wrapper adds its class to the label, `forwardedAs` picks the input element', () => {
    const Wrapped = styled(Checkbox).attrs({ size: 18 })<{ $active: boolean }>`
      z-index: 1;
    `;
    const { container } = customRender(
      <Wrapped
        $active
        forwardedAs="button"
      />,
    );
    const root = container.firstElementChild!;

    expect(root).toHaveClass('bh-checkbox');
    expect(root.classList.length).toBeGreaterThan(1);
    expect(root.firstElementChild!.tagName).toBe('BUTTON');
    expect(root.firstElementChild).toHaveClass('bh-checkbox__input');
    expect(container.querySelector('svg')).toHaveClass('bh-icon__size-18');
    expect(container.querySelector('[as]')).toBeNull();
    expect(container.querySelector('[theme]')).toBeNull();
  });

  test('the CheckboxStyled, CheckboxLabel and CheckboxBlock selectors select a Checkbox and its parts', () => {
    const rules = css`
      ${CheckboxStyled} {
        color: red;
      }
      ${CheckboxLabel} {
        color: red;
      }
      ${CheckboxBlock} {
        color: red;
      }
    `.join('');

    expect(rules).toMatch(/\.bh-checkbox\s*\{/);
    expect(rules).toContain('.bh-checkbox__label');
    expect(rules).toContain('.bh-checkbox__block');
  });

  test('legacy styled parts render the checkbox classes', () => {
    const { container } = customRender(
      <CheckboxStyled
        $disabled
        $fullWidth={false}
        $displayFlex
      >
        <CheckboxInput $preventScrollOnFocus />
        <CheckboxBlock $checkedColor="red">
          <CheckboxCheckedIcon />
        </CheckboxBlock>
        <CheckboxBlockSkeleton $size={16} />
      </CheckboxStyled>,
    );
    const root = container.firstElementChild!;
    const [input, block, skeleton] = Array.from(root.children) as HTMLElement[];

    expect(root).toHaveClass(
      'bh-checkbox',
      'bh-checkbox__disabled',
      'bh-checkbox__display-flex',
    );
    expect(root).not.toHaveClass('bh-checkbox__full-width');
    expect(input).toHaveClass(
      'bh-checkbox__input',
      'bh-checkbox__input-prevent-scroll',
    );
    expect(block).toHaveClass('bh-checkbox__block');
    expect(
      block.style.getPropertyValue('--bothub-checkbox-checked-color'),
    ).toBe('red');
    expect(block.querySelector('svg')).toHaveClass('bh-checkbox__icon');
    expect(skeleton).toHaveClass(
      'bh-skeleton',
      'bh-checkbox__skeleton',
      'bh-checkbox__skeleton-size-16',
    );
  });

  test('the skeleton size classes are scaled like the inline sizes', async () => {
    const sizes: Record<string, string[]> = {};
    postcss.parse(await compileModule()).walkRules(/skeleton-size-/, (rule) => {
      rule.walkDecls(({ prop, value }) => {
        sizes[rule.selector] = [...(sizes[rule.selector] ?? []), prop, value];
      });
    });

    expect(Object.keys(sizes)).toHaveLength(4);
    Object.entries(sizes).forEach(([selector, declarations]) => {
      const size = selector.replace('.bh-checkbox__skeleton-size-', '');
      expect(declarations).toEqual([
        'width',
        scaleValue('width', `${size}px`),
        'height',
        scaleValue('height', `${size}px`),
      ]);
    });
  });

  test('the checked color falls back to the accent colors', async () => {
    const cssText = await compileModule();

    expect(cssText).toContain(
      'border-color: var(--bothub-checkbox-checked-color, var(--bothub-colors-accent-primary))',
    );
    expect(cssText).toContain(
      'background: var(--bothub-checkbox-checked-color, var(--bothub-colors-accent-strong))',
    );
  });

  test('renders no styled-components CSS of its own', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(
          <>
            <Checkbox
              label="Label"
              checkedColor="red"
            />
            <Checkbox
              skeleton
              label
            />
          </>,
        ),
      );

      expect(html).toContain('bh-checkbox__block');
      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
