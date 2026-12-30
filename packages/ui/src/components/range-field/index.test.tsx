import { describe, test, expect, afterEach, vi } from 'vitest';
import { screen, fireEvent, cleanup } from '@testing-library/react';
import { customRender, TestProvider } from '@/ui/tests';
import { Tooltip } from '@/ui/components/tooltip';
import { RangeField, RangeFieldRange } from './index';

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

  test('className goes to the slider', () => {
    const { container } = customRender(<RangeField className="custom" />);
    const field = container.firstElementChild!;

    expect(field).not.toHaveClass('custom');
    expect(field.querySelector('.rc-slider')).toHaveClass(
      'bh-range-field__range',
      'custom',
    );
  });

  test('RangeFieldRange is the slider of a RangeField', () => {
    const onChange = vi.fn();
    const { container } = customRender(
      <>
        <RangeFieldRange
          $disabled={false}
          className="custom"
          classNames={{ track: 'custom-track' }}
          max={10}
          onChange={onChange}
        />
        <RangeFieldRange
          $disabled
          disabled
        />
      </>,
    );
    const [range, disabled] = Array.from(container.children);

    expect(range).toHaveClass('rc-slider', 'bh-range-field__range', 'custom');
    expect(range).not.toHaveClass('bh-range-field__range-disabled');
    expect(range.querySelector('.rc-slider-track')).toHaveClass('custom-track');
    expect(disabled).toHaveClass(
      'bh-range-field__range',
      'bh-range-field__range-disabled',
    );

    fireEvent.keyDown(range.querySelector('[role="slider"]')!, {
      key: 'ArrowRight',
      keyCode: 39,
    });
    expect(onChange).toHaveBeenCalledWith(1);
  });
});
