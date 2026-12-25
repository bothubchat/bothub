import path from 'path';
import postcss from 'postcss';
import { createRef, memo, Profiler, useState } from 'react';
import { describe, test, expect, afterEach, vi } from 'vitest';
import { act, cleanup, fireEvent, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { css, ServerStyleSheet, styled } from 'styled-components';
import { customRender } from '@/ui/tests';
import { CopyIcon } from '@/ui/icons/copy';
import { CheckSmallIcon } from '@/ui/icons/check-small';
import { DeleteChatIcon } from '@/ui/icons/delete-chat';
import { TooltipProvider } from '@/ui/components/tooltip';
import { scaleValue } from '@/ui/styles/scale/static';
import {
  Icon,
  iconClassName,
  IconProvider,
  IconStyled,
  useIconOrNull,
} from '.';
import { getIconSize } from './properties';
import classes from './styles.module.scss';

const getSize = (element: Element | null | undefined) =>
  (element as SVGElement | null)?.style.getPropertyValue('--bothub-icon-size');

describe('icon', () => {
  afterEach(() => {
    cleanup();
  });

  test('provider size overrides the default icon size', () => {
    const { container } = customRender(
      <IconProvider size={24}>
        <CopyIcon />
      </IconProvider>,
    );
    const svg = container.querySelector('svg');

    expect(svg?.getAttribute('width')).toBe('24');
    expect(svg?.getAttribute('height')).toBe('24');
  });

  test('uses the icon size without a provider', () => {
    const { container } = customRender(<CopyIcon size={12} />);
    const svg = container.querySelector('svg');

    expect(svg?.getAttribute('width')).toBe('12');
    expect(svg?.getAttribute('height')).toBe('12');
  });

  test('subscribes to the tooltip context only with enableTooltip', () => {
    let plainRenders = 0;
    let tooltipRenders = 0;
    const PlainIcon = memo(() => (
      <Profiler
        id="plain"
        onRender={() => {
          plainRenders++;
        }}
      >
        <CopyIcon data-testid="plain" />
      </Profiler>
    ));
    const TooltipIcon = memo(() => (
      <Profiler
        id="tooltip"
        onRender={() => {
          tooltipRenders++;
        }}
      >
        <CopyIcon
          data-testid="tooltip"
          enableTooltip
        />
      </Profiler>
    ));
    const onMouseEnter = vi.fn();
    let rerenderProvider: () => void = () => {};
    const Host = () => {
      const [, setTick] = useState(0);
      rerenderProvider = () => setTick((tick) => tick + 1);

      return (
        <TooltipProvider
          handleTooltipMouseEnter={(event) => onMouseEnter(event)}
          handleTooltipMouseLeave={() => {}}
          handleTooltipPointerMove={() => {}}
        >
          <PlainIcon />
          <TooltipIcon />
        </TooltipProvider>
      );
    };

    customRender(<Host />);
    act(() => rerenderProvider());

    expect(plainRenders).toBe(1);
    expect(tooltipRenders).toBe(2);

    fireEvent.mouseEnter(screen.getByTestId('plain'));
    expect(onMouseEnter).not.toHaveBeenCalled();
    fireEvent.mouseEnter(screen.getByTestId('tooltip'));
    expect(onMouseEnter).toHaveBeenCalledTimes(1);
  });

  test('keeps the provider value stable for the same props', () => {
    const values = new Set<unknown>();
    const Consumer = memo(() => {
      values.add(useIconOrNull());

      return null;
    });
    let rerender: () => void = () => {};
    const Host = () => {
      const [, setTick] = useState(0);
      rerender = () => setTick((tick) => tick + 1);

      return (
        <IconProvider
          size={20}
          fill="#fff"
        >
          <Consumer />
        </IconProvider>
      );
    };

    customRender(<Host />);
    act(() => rerender());

    expect(values.size).toBe(1);
  });

  describe('styles', () => {
    test('the classes are those of the SCSS module', () => {
      expect(classes.root).toBe('bh-icon');
      expect(classes['size-18']).toBe('bh-icon__size-18');
      expect(iconClassName).toBe('bh-icon');
    });

    test('a common size is a class that sets the scaled size', async () => {
      const { compileScss } = await import('../../../build/scss');
      const srcPath = path.resolve(__dirname, '../..');
      const { css } = await compileScss(
        path.join(__dirname, 'styles.module.scss'),
        srcPath,
      );
      const sizes: Record<string, string> = {};
      postcss.parse(css).walkRules(/__size-/, (rule) => {
        rule.walkDecls('--bothub-icon-size', ({ value }) => {
          sizes[rule.selector] = value;
        });
      });

      expect(Object.keys(sizes).length).toBeGreaterThan(10);
      Object.entries(sizes).forEach(([selector, value]) => {
        const size = Number(selector.replace('.bh-icon__size-', ''));
        expect(value, selector).toBe(getIconSize(size));
      });
    });

    test('an svg with the icon and size classes and no inline size', () => {
      const { container } = customRender(<CopyIcon size={24} />);
      const svg = container.querySelector('svg')!;

      expect(svg.getAttribute('class')).toBe('bh-icon bh-icon__size-24');
      expect(getSize(svg)).toBe('');
    });

    test('other sizes are set inline, scaled', () => {
      const { container } = customRender(<CopyIcon size={25} />);
      const svg = container.querySelector('svg')!;

      expect(svg.getAttribute('class')).toBe('bh-icon');
      expect(getSize(svg)).toBe(
        'calc((1 + var(--bothub-ui-scale-on, 0) * (var(--bothub-scale, 1) - 1)) * 25px)',
      );
      expect(getSize(svg)).toBe(scaleValue('width', '25px'));
    });

    test('the provider size and the default size pick the size', () => {
      const { container } = customRender(
        <>
          <CopyIcon />
          <IconProvider size={32}>
            <CopyIcon size={12} />
          </IconProvider>
          <Icon size={1} />
        </>,
      );
      const [own, provided, small] = container.querySelectorAll('svg');

      expect(own).toHaveClass('bh-icon__size-18');
      expect(provided).toHaveClass('bh-icon__size-32');
      expect(getSize(provided)).toBe('');
      // ±1px is not scaled, as by BothubStyleSheetManager.
      expect(getSize(small)).toBe('1px');
    });

    test('does not generate a class per uncommon size', () => {
      const { container } = customRender(
        <>
          <CopyIcon size={13} />
          <CopyIcon size={47} />
        </>,
      );
      const [small, large] = container.querySelectorAll('svg');

      expect(small.getAttribute('class')).toBe('bh-icon');
      expect(large.getAttribute('class')).toBe('bh-icon');
    });

    test('passes className, style, DOM props and ref through', () => {
      const ref = createRef<SVGSVGElement>();
      const onClick = vi.fn();
      const { container } = customRender(
        <CopyIcon
          {...{ ref }}
          className="custom"
          style={{ opacity: 0.5, width: 30 }}
          id="icon"
          data-testid="icon"
          onClick={onClick}
          fill="red"
        />,
      );
      const svg = container.querySelector('svg')!;

      fireEvent.click(svg);

      expect(svg).toHaveClass('bh-icon', 'custom');
      expect(svg).toHaveAttribute('id', 'icon');
      expect(svg).toHaveAttribute('data-testid', 'icon');
      expect(svg.style.opacity).toBe('0.5');
      expect(svg.style.width).toBe('30px');
      expect(svg.style.color).toBe('red');
      expect(svg).toHaveClass('bh-icon__size-18');
      expect(getSize(svg)).toBe('');
      expect(ref.current).toBe(svg);
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    test('an icon with a tooltip has the same classes and size', () => {
      const { container } = customRender(
        <CopyIcon
          enableTooltip
          size={20}
          className="custom"
        />,
      );
      const svg = container.querySelector('svg')!;

      expect(svg.getAttribute('class')).toBe('bh-icon bh-icon__size-20 custom');
      expect(getSize(svg)).toBe('');
    });

    test('a styled() wrapper adds its class and keeps forwardedAs', () => {
      const Wrapped = styled(CopyIcon)`
        width: 30px;
      `;
      const { container } = customRender(
        <>
          <Wrapped data-testid="wrapped" />
          <Wrapped
            forwardedAs="span"
            data-testid="span"
          />
          <Wrapped
            forwardedAs="span"
            enableTooltip
            data-testid="tooltip-span"
          />
        </>,
      );
      const svg = screen.getByTestId('wrapped');

      expect(svg.tagName).toBe('svg');
      expect(svg).toHaveClass('bh-icon');
      expect(svg.classList.length).toBeGreaterThan(1);
      expect(screen.getByTestId('span').tagName).toBe('SPAN');
      expect(screen.getByTestId('span')).toHaveClass('bh-icon');
      expect(screen.getByTestId('span')).not.toHaveAttribute('as');
      expect(screen.getByTestId('tooltip-span').tagName).toBe('SPAN');
      expect(container.querySelectorAll('[as], [forwardedAs]')).toHaveLength(0);
    });

    test('a selector for icons in a styled component', () => {
      expect(
        css`
          & .${iconClassName} {
            width: 24px;
          }
        `.join(''),
      ).toContain('.bh-icon');
    });

    test('the deprecated IconStyled still sizes the svg by its attributes', () => {
      const { container } = customRender(
        <IconStyled
          width={24}
          height={12}
        />,
      );
      const svg = container.querySelector('svg')!;
      const style = getComputedStyle(svg);

      expect(style.display).toBe('inline-flex');
      expect(style.width).toBe('24px');
      expect(style.height).toBe('12px');
    });

    test('renders no styled-components CSS', () => {
      const sheet = new ServerStyleSheet();
      try {
        renderToString(
          sheet.collectStyles(
            <>
              <CopyIcon size={24} />
              <DeleteChatIcon enableTooltip />
              <IconProvider size={12}>
                <CheckSmallIcon />
              </IconProvider>
            </>,
          ),
        );

        expect(sheet.getStyleTags()).toBe('');
      } finally {
        sheet.seal();
      }
    });
  });

  describe('color', () => {
    const getColor = (container: HTMLElement) =>
      container.querySelector('svg')?.style.color;

    test('the parts are drawn with the color of the svg', () => {
      const { container } = customRender(<CheckSmallIcon />);

      expect(container.querySelector('path')?.getAttribute('fill')).toBe(
        'currentColor',
      );
      expect(getColor(container)).toBe('white');
    });

    test('fill wins over a provider, a provider over the default', () => {
      const { container } = customRender(
        <IconProvider fill="blue">
          <CheckSmallIcon />
          <CheckSmallIcon fill="red" />
        </IconProvider>,
      );
      const [provided, own] = container.querySelectorAll('svg');

      expect(provided.style.color).toBe('blue');
      expect(own.style.color).toBe('red');
    });

    test('outlined icons follow the provider stroke', () => {
      const { container } = customRender(
        <IconProvider
          fill="blue"
          stroke="green"
        >
          <DeleteChatIcon />
        </IconProvider>,
      );

      expect(getColor(container)).toBe('green');
    });

    test('a color may be a CSS variable', () => {
      const { container } = customRender(
        <CheckSmallIcon fill="var(--bothub-colors-base-white)" />,
      );

      expect(getColor(container)).toBe('var(--bothub-colors-base-white)');
    });

    test('fill none keeps the parts colored', () => {
      const { container } = customRender(<CheckSmallIcon fill="none" />);
      const svg = container.querySelector('svg');

      expect(svg?.getAttribute('fill')).toBe('none');
      expect(getColor(container)).toBe('white');
    });
  });
});
