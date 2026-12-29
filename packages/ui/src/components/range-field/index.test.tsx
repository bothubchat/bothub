import { describe, test, expect, afterEach, vi } from 'vitest';
import { screen, fireEvent, cleanup } from '@testing-library/react';
import { css, styled } from 'styled-components';
import { customRender, TestProvider } from '@/ui/tests';
import { Tooltip } from '@/ui/components/tooltip';
import {
  RangeField,
  RangeFieldErrorText,
  RangeFieldFormattedValue,
  RangeFieldLabel,
  RangeFieldRange,
  RangeFieldRangeThumb,
  RangeFieldSkeleton,
  RangeFieldStyled,
} from './index';

describe('RangeField', () => {
  afterEach(() => {
    cleanup();
  });

  test('keeps its own value and reports changes when uncontrolled', () => {
    const onChange = vi.fn();
    customRender(
      <RangeField
        min={0}
        max={10}
        onChange={onChange}
      />,
    );

    const slider = screen.getByRole('slider');
    fireEvent.keyDown(slider, { key: 'ArrowRight', keyCode: 39 });

    expect(onChange).toHaveBeenCalledWith(1);
    expect(slider.getAttribute('aria-valuenow')).toBe('1');
  });

  test('switches between uncontrolled and controlled without crashing', () => {
    const { rerender } = customRender(
      <RangeField
        min={0}
        max={10}
      />,
    );
    expect(screen.getByRole('slider').getAttribute('aria-valuenow')).toBe('0');

    rerender(
      <TestProvider>
        <RangeField
          min={0}
          max={10}
          value={5}
        />
      </TestProvider>,
    );
    expect(screen.getByRole('slider').getAttribute('aria-valuenow')).toBe('5');

    rerender(
      <TestProvider>
        <RangeField
          min={0}
          max={10}
        />
      </TestProvider>,
    );
    expect(screen.getByRole('slider')).not.toBeNull();
  });

  test('shows the outer tooltip when the label is hovered', () => {
    customRender(
      <Tooltip label="Label hint">
        <RangeField label="Temperature" />
      </Tooltip>,
    );

    fireEvent.pointerEnter(screen.getByText('Temperature'));
    expect(screen.getByText('Label hint')).not.toBeNull();
  });

  test('renders the classes of the SCSS module', () => {
    const { container, getByText } = customRender(
      <RangeField
        label="Label"
        error="Error"
        value={5}
        max={10}
        formatValue={(value) => `${value} items`}
      />,
    );
    const root = container.firstElementChild!;
    const slider = container.querySelector('.rc-slider')!;
    const handle = screen.getByRole('slider');

    expect(root).toHaveClass('bh-range-field', 'bh-range-field__limited-width');
    expect(getByText('Label')).toHaveClass(
      'bh-typography__input-sm',
      'bh-range-field__label',
    );
    expect(getByText('5 items')).toHaveClass('bh-range-field__formatted-value');
    expect(slider).toHaveClass('bh-range-field__range');
    expect(slider).not.toHaveClass('bh-range-field__range-disabled');
    expect(slider.querySelector('.rc-slider-track')).toHaveClass(
      'custom-track',
    );
    expect(handle.parentElement).toHaveClass('bh-range-field__thumb');
    expect(handle.parentElement).toHaveAttribute('prefixCls', 'rc-slider');
    expect(getByText('Error')).toHaveClass(
      'bh-typography__input-sm',
      'bh-range-field__error-text',
    );
  });

  test('fullWidth, disabled and skeleton are classes', () => {
    const { container } = customRender(
      <>
        <RangeField
          fullWidth
          disabled
        />
        <RangeField skeleton />
      </>,
    );
    const [field, skeleton] = Array.from(container.children);

    expect(field).toHaveClass('bh-range-field__disabled');
    expect(field).not.toHaveClass('bh-range-field__limited-width');
    expect(field.querySelector('.rc-slider')).toHaveClass(
      'bh-range-field__range-disabled',
    );
    expect(field.querySelector('[role="slider"]')!.parentElement).toHaveClass(
      'bh-range-field__thumb-disabled',
    );
    expect(skeleton.querySelector('.rc-slider')).toBeNull();
    expect(skeleton.lastElementChild).toHaveClass(
      'bh-skeleton',
      'bh-range-field__skeleton',
    );
  });

  test('className goes to the slider, as before', () => {
    const Wrapped = styled(RangeField)`
      height: 24px;
    `;
    const { container } = customRender(
      <>
        <RangeField className="custom" />
        <Wrapped />
      </>,
    );
    const [field, wrapped] = Array.from(container.children);

    expect(field).not.toHaveClass('custom');
    expect(field.querySelector('.rc-slider')).toHaveClass(
      'bh-range-field__range',
      'custom',
    );
    const slider = wrapped.querySelector('.rc-slider')!;
    expect(slider).toHaveClass('bh-range-field__range');
    expect(slider.classList.length).toBeGreaterThan(3);
  });

  test('the styled parts select the parts of every RangeField', () => {
    // RangeFieldRange is typed as a plain component: as a selector, through
    // the class a styled component turns into
    expect(String(RangeFieldRange)).toBe('.bh-range-field__range');
    expect(
      css`
        ${RangeFieldLabel} {
          color: red;
        }
      `.join(''),
    ).toContain('.bh-range-field__label');
  });

  test('legacy parts render the RangeField classes', () => {
    const { container } = customRender(
      <RangeFieldStyled
        $fullWidth={false}
        $disabled
      >
        <RangeFieldLabel>label</RangeFieldLabel>
        <RangeFieldFormattedValue>value</RangeFieldFormattedValue>
        <RangeFieldRange
          $disabled
          classNames={{ track: 'custom-track' }}
        />
        <RangeFieldRangeThumb $disabled={false} />
        <RangeFieldSkeleton />
        <RangeFieldErrorText>error</RangeFieldErrorText>
      </RangeFieldStyled>,
    );
    const root = container.firstElementChild!;
    const [label, value, range, thumb, skeleton, error] = Array.from(
      root.children,
    );

    expect(root).toHaveClass(
      'bh-range-field',
      'bh-range-field__limited-width',
      'bh-range-field__disabled',
    );
    expect(label).toHaveClass('bh-range-field__label');
    expect(value).toHaveClass('bh-range-field__formatted-value');
    expect(range).toHaveClass(
      'rc-slider',
      'bh-range-field__range',
      'bh-range-field__range-disabled',
    );
    expect(thumb).toHaveClass('bh-range-field__thumb');
    expect(thumb).not.toHaveClass('bh-range-field__thumb-disabled');
    expect(skeleton).toHaveClass('bh-skeleton', 'bh-range-field__skeleton');
    expect(error).toHaveClass('bh-range-field__error-text');
  });
});
