import React from 'react';
import { describe, test, expect, afterEach } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { css, ServerStyleSheet, styled } from 'styled-components';
import { customRender, TestProvider } from '@/ui/tests';
import { scaleValue } from '@/ui/styles/scale/static';
import { Button } from '@/ui/components/button';
import {
  Tooltip,
  TooltipAlign,
  TooltipBlock,
  TooltipCode,
  TooltipColumn,
  TooltipImage,
  TooltipLabel,
  TooltipLabelBold,
  TooltipMarkdown,
  TooltipPlacement,
  TooltipStyled,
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
      column: 'bh-tooltip__column',
      image: 'bh-tooltip__image',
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
    // Scaled like the px the styled component interpolated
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
    // No styled-components classes in the popup
    expect(popup.outerHTML).not.toMatch(/sc-/);
  });

  test('a styled(Tooltip) puts its class on the popup', () => {
    const Wrapped = styled(Tooltip)`
      z-index: 101;
    `;
    const popup = showTooltip(
      <Wrapped label="Label">
        <Button>Hover</Button>
      </Wrapped>,
    );

    expect(popup).toHaveClass('bh-tooltip', 'bh-tooltip__center');
    expect([...popup.classList].some((name) => !name.startsWith('bh-'))).toBe(
      true,
    );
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

  test('the TooltipLabel and TooltipLabelBold selectors match the parts of Tooltip too', () => {
    expect(
      css`
        ${TooltipLabel} {
          color: red;
        }
        ${TooltipLabelBold} {
          color: red;
        }
      `.join(''),
    ).toMatch(/\.bh-tooltip__label\b[\s\S]*\.bh-tooltip__label-bold\b/);

    customRender(
      <TooltipLabel>
        <TooltipLabelBold>Bold</TooltipLabelBold> text
      </TooltipLabel>,
    );

    expect(screen.getByText('Bold')).toHaveClass(
      'bh-typography__body-s-semibold',
      'bh-tooltip__label-bold',
    );
    expect(screen.getByText('Bold').parentElement).toHaveClass(
      'bh-typography__body-s-medium',
      'bh-tooltip__label',
    );
  });

  test('styled(TooltipLabel) keeps working', () => {
    const RowLabel = styled(TooltipLabel)`
      flex: 1;
    `;
    customRender(<RowLabel component="p">Row</RowLabel>);
    const row = screen.getByText('Row');

    expect(row.tagName).toBe('P');
    expect(row).toHaveClass(
      'bh-tooltip__label',
      'bh-typography__body-s-medium',
    );
  });

  test('the legacy parts render the tooltip classes', () => {
    const ref = React.createRef<HTMLDivElement>();
    customRender(
      <TooltipStyled
        ref={ref as React.RefObject<HTMLDivElement>}
        $placement="center-right"
        $align="auto"
        $inverted={false}
        data-testid="popup"
      >
        <TooltipBlock
          $variant="primary"
          $contentWidth={120}
          data-testid="block"
        >
          <TooltipMarkdown data-testid="markdown">
            <TooltipCode>code</TooltipCode>
          </TooltipMarkdown>
          <TooltipColumn data-testid="column">
            <TooltipImage
              src="image.png"
              alt="Image"
            />
          </TooltipColumn>
        </TooltipBlock>
      </TooltipStyled>,
    );

    expect(screen.getByTestId('popup')).toHaveClass(
      'bh-tooltip',
      'bh-tooltip__row-reverse',
      'bh-tooltip__center',
    );
    expect(ref.current).toBe(screen.getByTestId('popup'));
    expect(screen.getByTestId('block')).toHaveClass(
      'bh-tooltip__block',
      'bh-tooltip__block-primary',
      'bh-tooltip__block-width',
    );
    expect(
      screen
        .getByTestId('block')
        .style.getPropertyValue('--bothub-tooltip-content-width'),
    ).toBe(scaleValue('max-width', '120px'));
    expect(screen.getByTestId('markdown')).toHaveClass('bh-tooltip__markdown');
    expect(screen.getByText('code').tagName).toBe('CODE');
    expect(screen.getByText('code')).toHaveClass('bh-tooltip__code');
    expect(screen.getByTestId('column')).toHaveClass('bh-tooltip__column');
    expect(screen.getByAltText('Image')).toHaveClass(
      'bh-image',
      'bh-tooltip__image',
    );
  });

  test('TooltipImage rounds the Image skeleton, whose CSS comes first', () => {
    const { container } = customRender(
      <TooltipImage
        src="image.png"
        alt="Image"
        width={40}
        height={40}
        loading="skeleton"
      />,
    );
    const skeleton = container.querySelector<HTMLElement>('.bh-skeleton')!;

    expect(skeleton).toHaveClass('bh-image__skeleton', 'bh-tooltip__image');
    expect(getComputedStyle(skeleton).borderRadius).toBe(
      scaleValue('border-radius', '4px'),
    );
  });

  test('renders no styled-components CSS', () => {
    const collect = (element: React.ReactElement) => {
      const sheet = new ServerStyleSheet();
      try {
        renderToString(sheet.collectStyles(element));
        return sheet.getStyleTags();
      } finally {
        sheet.seal();
      }
    };

    // The provider's global styles only.
    expect(
      collect(
        <TestProvider disableGlobalStyle>
          <Tooltip label="Label">
            <Button>Hover</Button>
          </Tooltip>
          <TooltipArrow variant="primary" />
        </TestProvider>,
      ),
    ).toBe(collect(<TestProvider disableGlobalStyle>{null}</TestProvider>));
  });
});
