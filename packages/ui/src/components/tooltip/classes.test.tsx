import React from 'react';
import { describe, test, expect, afterEach } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { customRender } from '@/ui/tests';
import { scaleValue } from '@/ui/styles/scale/static';
import { Button } from '@/ui/components/button';
import {
  Tooltip,
  TooltipAlign,
  TooltipLabel,
  TooltipLabelBold,
  TooltipPlacement,
} from '.';
import { TooltipArrow } from './arrow';
import classes from './styles.module.scss';

afterEach(() => {
  cleanup();
});

const showTooltip = (element: React.ReactElement) => {
  customRender(element);
  fireEvent.mouseEnter(screen.getByRole('button'));

  return screen.getByRole('tooltip');
};

describe('tooltip classes', () => {
  test('the classes are those of the SCSS module', () => {
    expect(classes).toEqual({
      root: 'bh-tooltip',
      row: 'bh-tooltip__row',
      'row-reverse': 'bh-tooltip__row-reverse',
      start: 'bh-tooltip__start',
      center: 'bh-tooltip__center',
      end: 'bh-tooltip__end',
      block: 'bh-tooltip__block',
      'block-primary': 'bh-tooltip__block-primary',
      'block-secondary': 'bh-tooltip__block-secondary',
      'block-width': 'bh-tooltip__block-width',
      label: 'bh-tooltip__label',
      'label-bold': 'bh-tooltip__label-bold',
      markdown: 'bh-tooltip__markdown',
      code: 'bh-tooltip__code',
    });
  });

  test('placement, align and inverted pick the direction and alignment', () => {
    const cases: [TooltipPlacement, TooltipAlign, boolean, string[]][] = [
      ['top', 'auto', false, ['bh-tooltip__center']],
      ['top-left', 'auto', true, ['bh-tooltip__start']],
      ['top-right', 'auto', false, ['bh-tooltip__end']],
      ['top-right', 'left', false, ['bh-tooltip__start']],
      ['top-left', 'right', false, ['bh-tooltip__end']],
      ['center-left', 'left', false, ['bh-tooltip__row', 'bh-tooltip__center']],
      [
        'center-left',
        'auto',
        true,
        ['bh-tooltip__row-reverse', 'bh-tooltip__center'],
      ],
      [
        'center-right',
        'right',
        false,
        ['bh-tooltip__row-reverse', 'bh-tooltip__center'],
      ],
      ['center-right', 'auto', true, ['bh-tooltip__row', 'bh-tooltip__center']],
    ];

    cases.forEach(([placement, align, inverted, modifiers]) => {
      const popup = showTooltip(
        <Tooltip
          label="Label"
          placement={placement}
          align={align}
          inverted={inverted}
          className="custom"
        >
          <Button>Hover</Button>
        </Tooltip>,
      );

      expect(popup.className).toBe(
        ['bh-tooltip', ...modifiers, 'custom'].join(' '),
      );
      cleanup();
    });
  });

  test('the block, its variant and contentWidth, the label', () => {
    const popup = showTooltip(
      <Tooltip
        label="Label"
        variant="secondary"
        contentWidth={300}
      >
        <Button>Hover</Button>
      </Tooltip>,
    );
    const block = popup.querySelector('span')!;

    expect(block.className).toBe(
      'bh-tooltip__block bh-tooltip__block-secondary bh-tooltip__block-width',
    );
    // Scaled like the px of the CSS
    expect(block.style.getPropertyValue('--bothub-tooltip-content-width')).toBe(
      scaleValue('max-width', '300px'),
    );
    expect(screen.getByText('Label')).toHaveClass(
      'bh-typography__body-s-medium',
      'bh-tooltip__label',
    );
    expect(popup.querySelector('svg')).toHaveClass('bh-tooltip-arrow');
    expect(popup.querySelector('path')).toHaveAttribute(
      'fill',
      'var(--bothub-colors-gray-scale-gray3)',
    );
  });

  test('className goes to the popup', () => {
    const popup = showTooltip(
      <Tooltip
        label="Label"
        className="custom"
      >
        <Button>Hover</Button>
      </Tooltip>,
    );

    expect(popup).toHaveClass('bh-tooltip', 'bh-tooltip__center', 'custom');
  });

  test('the arrow: a fill attribute per variant, its transform inline', () => {
    const { container } = render(
      <TooltipArrow
        variant="primary"
        placement="center-left"
      />,
    );
    const svg = container.querySelector('svg')!;

    expect(svg).toHaveClass('bh-tooltip-arrow');
    expect(svg.style.transform).toBe('translateX(-12px) rotate(-90deg)');
    // An attribute: any rule of a consumer wins over it.
    expect(svg.querySelector('path')).toHaveAttribute(
      'fill',
      'var(--bothub-colors-gray-scale-gray2)',
    );
  });

  test('TooltipLabel and TooltipLabelBold are the texts of a label', () => {
    customRender(
      <TooltipLabel
        component="p"
        className="custom"
      >
        <TooltipLabelBold>Bold</TooltipLabelBold> text
      </TooltipLabel>,
    );

    expect(screen.getByText('Bold')).toHaveClass(
      'bh-typography__body-s-semibold',
      'bh-tooltip__label-bold',
    );
    const label = screen.getByText('Bold').parentElement!;
    expect(label.tagName).toBe('P');
    expect(label).toHaveClass(
      'bh-typography__body-s-medium',
      'bh-tooltip__label',
      'custom',
    );
  });
});
