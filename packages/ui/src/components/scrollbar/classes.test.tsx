import { describe, test, expect, afterEach, beforeEach, vi } from 'vitest';
import { act, cleanup, fireEvent } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { css, ServerStyleSheet, styled } from 'styled-components';
import { customRender } from '@/ui/tests';
import { scaleValue } from '@/ui/styles/scale/static';
import {
  Scrollbar,
  ScrollbarContent,
  scrollbarContentClassName,
  ScrollbarProvider,
  ScrollbarShadow,
  ScrollbarShadows,
  ScrollbarStyled,
  scrollbarWrapperClassName,
} from '.';
import classes from './styles.module.scss';
import shadowClasses from './shadow/styles.module.scss';

beforeEach(() => {
  // jsdom has no ResizeObserver, the scrollbar needs it
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}

      unobserve() {}

      disconnect() {}
    },
  );
  // A disabled Scrollbar scrolls back on scroll; jsdom has no scrollTo.
  Element.prototype.scrollTo = () => {};
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const expectModuleClasses = (
  moduleClasses: Readonly<Record<string, string>>,
  block: string,
) =>
  expect(Object.entries(moduleClasses)).toEqual(
    Object.keys(moduleClasses).map((name) => [
      name,
      name === 'root' ? block : `${block}__${name}`,
    ]),
  );

/** A Scrollbar with shadows on every side, scrolled away from the edges. */
const renderWithShadows = (
  props: Partial<React.ComponentProps<typeof Scrollbar>> = {},
) => {
  const { container } = customRender(
    <Scrollbar
      scrollShadows={{
        left: <ScrollbarShadow side="left" />,
        right: <ScrollbarShadow side="right" />,
        top: <ScrollbarShadow side="top" />,
        bottom: <ScrollbarShadow side="bottom" />,
      }}
      {...props}
    >
      <div>content</div>
    </Scrollbar>,
  );
  const wrapper = container.firstElementChild as HTMLElement;
  const content = wrapper.firstElementChild as HTMLElement;
  Object.defineProperties(content, {
    scrollTop: { configurable: true, value: 100 },
    scrollHeight: { configurable: true, value: 2000 },
    clientHeight: { configurable: true, value: 500 },
    scrollLeft: { configurable: true, value: 100 },
    scrollWidth: { configurable: true, value: 2000 },
    clientWidth: { configurable: true, value: 500 },
  });
  act(() => {
    fireEvent.scroll(content);
  });

  return { wrapper, content };
};

const getShadows = (wrapper: HTMLElement) =>
  Array.from(
    wrapper.querySelectorAll<HTMLElement>(`.${shadowClasses.root}`),
  ).map((shadow) => ({
    shadow,
    content: shadow.firstElementChild as HTMLElement,
  }));

describe('scrollbar classes', () => {
  test('the classes are those of the SCSS modules', () => {
    expectModuleClasses(classes, 'bh-scrollbar');
    expectModuleClasses(shadowClasses, 'bh-scrollbar-shadow');
    expect(scrollbarContentClassName).toBe('bh-scrollbar');
    expect(scrollbarWrapperClassName).toBe('bh-scrollbar__wrapper');
  });

  test('the scrolling element: the default variant and size are classes', () => {
    const { container } = customRender(
      <Scrollbar className="custom">
        <div>content</div>
      </Scrollbar>,
    );
    const content = container.firstElementChild as HTMLElement;

    expect(content.className).toBe(
      'bh-scrollbar bh-scrollbar__enabled bh-scrollbar__size-6 custom',
    );
    expect(content).not.toHaveAttribute('style');
  });

  test('variant, overflow, disabled and the common sizes are classes', () => {
    const render = (props: React.ComponentProps<typeof Scrollbar>) => {
      const { container } = customRender(<Scrollbar {...props} />);
      const content = container.firstElementChild as HTMLElement;
      const result = {
        className: content.className,
        style: content.getAttribute('style'),
      };
      cleanup();
      return result;
    };

    expect(render({ variant: 'secondary', size: 5 })).toEqual({
      className:
        'bh-scrollbar bh-scrollbar__enabled bh-scrollbar__secondary bh-scrollbar__size-5',
      style: null,
    });
    expect(render({ size: 0, overflow: 'visible' })).toEqual({
      className:
        'bh-scrollbar bh-scrollbar__visible bh-scrollbar__enabled bh-scrollbar__size-0',
      style: null,
    });
    // Disabled: no scrollbar, so neither the variant nor a size.
    expect(render({ variant: 'secondary', size: 10, disabled: true })).toEqual({
      className: 'bh-scrollbar bh-scrollbar__disabled',
      style: null,
    });
  });

  test('another size is set inline, scaled like the styled component', () => {
    const { container } = customRender(
      <>
        <Scrollbar size={10} />
        <Scrollbar
          size={7.5}
          variant="secondary"
        />
      </>,
    );
    const [primary, secondary] = Array.from(
      container.children,
    ) as HTMLElement[];

    expect(primary.className).toBe('bh-scrollbar bh-scrollbar__enabled');
    expect(primary.style.getPropertyValue('--bothub-scrollbar-size')).toBe(
      scaleValue('width', '10px'),
    );
    expect(primary.style.getPropertyValue('--bothub-scrollbar-radius')).toBe(
      '',
    );
    expect(secondary.style.getPropertyValue('--bothub-scrollbar-size')).toBe(
      scaleValue('width', '7.5px'),
    );
    expect(secondary.style.getPropertyValue('--bothub-scrollbar-radius')).toBe(
      scaleValue('border-radius', '3.75px'),
    );
    expect(scaleValue('width', '10px')).toContain('* 10px');
  });

  test('with scrollShadows: the wrapper, its class and the shadows layer', () => {
    const { container } = customRender(
      <>
        <Scrollbar
          scrollShadows={{}}
          scrollbarClassName="custom-wrapper"
          className="custom-content"
        >
          <div>content</div>
        </Scrollbar>
        <Scrollbar
          scrollShadows={{}}
          overflow="visible"
          disableShadows
        />
      </>,
    );
    const [wrapper, visibleWrapper] = Array.from(
      container.children,
    ) as HTMLElement[];
    const [content, layer] = Array.from(wrapper.children);

    expect(wrapper.className).toBe('bh-scrollbar__wrapper custom-wrapper');
    expect(content).toHaveClass('bh-scrollbar', 'custom-content');
    expect(layer.className).toBe('bh-scrollbar__shadows');
    expect(visibleWrapper.className).toBe(
      'bh-scrollbar__wrapper bh-scrollbar__wrapper-visible',
    );
    expect(visibleWrapper.children).toHaveLength(1);
    expect(visibleWrapper.firstElementChild).toHaveClass(
      'bh-scrollbar__visible',
    );
  });

  test('a styled() wrapper adds its class to the scrolling element', () => {
    const Wrapped = styled(Scrollbar)`
      height: 100%;
    `;
    const { container } = customRender(<Wrapped variant="secondary" />);
    const content = container.firstElementChild!;

    expect(content).toHaveClass('bh-scrollbar', 'bh-scrollbar__secondary');
    expect(content.classList.length).toBeGreaterThan(4);
  });

  test('a styled() override wins over the Scrollbar CSS', () => {
    // Like MessageButtonsScrollbarWrapper.
    const Wrapped = styled(Scrollbar)`
      width: 100%;
      overflow-y: hidden;
    `;
    const { container } = customRender(
      <>
        <Scrollbar />
        <Wrapped />
      </>,
    );
    const [plain, wrapped] = Array.from(container.children);

    expect(getComputedStyle(plain).width).toBe('inherit');
    expect(getComputedStyle(plain).overflow).toBe('auto');
    expect(getComputedStyle(wrapped).width).toBe('100%');
    expect(getComputedStyle(wrapped).overflowY).toBe('hidden');
  });
});

describe('scrollbar shadow classes', () => {
  test('a side, the scrollbar size along it and the default gradient', () => {
    const { wrapper } = renderWithShadows();
    const shadows = getShadows(wrapper);

    expect(shadows.map(({ shadow }) => shadow.className)).toEqual([
      'bh-scrollbar-shadow bh-scrollbar-shadow__left bh-scrollbar-shadow__vertical bh-scrollbar-shadow__size-6',
      'bh-scrollbar-shadow bh-scrollbar-shadow__right bh-scrollbar-shadow__vertical bh-scrollbar-shadow__size-6',
      'bh-scrollbar-shadow bh-scrollbar-shadow__top bh-scrollbar-shadow__horizontal bh-scrollbar-shadow__size-6',
      'bh-scrollbar-shadow bh-scrollbar-shadow__bottom bh-scrollbar-shadow__horizontal bh-scrollbar-shadow__size-6',
    ]);
    shadows.forEach(({ shadow, content }, index) => {
      const side = ['left', 'right', 'top', 'bottom'][index];
      expect(shadow).not.toHaveAttribute('style');
      expect(content.className).toBe(
        `bh-scrollbar-shadow__content bh-scrollbar-shadow__gradient-${side}`,
      );
      // No color: the gradient comes from the class.
      expect(content.style.background).toBe('');
      expect(content.style.opacity).not.toBe('');
    });
  });

  test('disabled: the whole side; another size: inline, scaled', () => {
    const disabled = getShadows(renderWithShadows({ disabled: true }).wrapper);

    expect(disabled.map(({ shadow }) => shadow.className)).toEqual([
      'bh-scrollbar-shadow bh-scrollbar-shadow__left bh-scrollbar-shadow__vertical-disabled',
      'bh-scrollbar-shadow bh-scrollbar-shadow__right bh-scrollbar-shadow__vertical-disabled',
      'bh-scrollbar-shadow bh-scrollbar-shadow__top bh-scrollbar-shadow__horizontal-disabled',
      'bh-scrollbar-shadow bh-scrollbar-shadow__bottom bh-scrollbar-shadow__horizontal-disabled',
    ]);
    cleanup();

    const [left, , top] = getShadows(renderWithShadows({ size: 9 }).wrapper);

    expect(left.shadow.className).toBe(
      'bh-scrollbar-shadow bh-scrollbar-shadow__left bh-scrollbar-shadow__vertical',
    );
    expect(top.shadow.className).toBe(
      'bh-scrollbar-shadow bh-scrollbar-shadow__top bh-scrollbar-shadow__horizontal',
    );
    expect(left.shadow.style.getPropertyValue('--bothub-scrollbar-size')).toBe(
      scaleValue('width', '9px'),
    );
  });

  test('a color of the shadow or the Scrollbar: the gradient inline, as before', () => {
    const { container } = customRender(
      <Scrollbar
        scrollShadows={{
          color: 'rgb(1, 2, 3)',
          size: 40,
          top: <ScrollbarShadow side="top" />,
          bottom: (
            <ScrollbarShadow
              side="bottom"
              color="rgb(4, 5, 6)"
              size={20}
            />
          ),
        }}
      >
        <div>content</div>
      </Scrollbar>,
    );
    const wrapper = container.firstElementChild as HTMLElement;
    const content = wrapper.firstElementChild as HTMLElement;
    Object.defineProperties(content, {
      scrollTop: { configurable: true, value: 100 },
      scrollHeight: { configurable: true, value: 2000 },
      clientHeight: { configurable: true, value: 500 },
    });
    act(() => {
      fireEvent.scroll(content);
    });
    const [top, bottom] = getShadows(wrapper);

    expect(top.content.className).toBe('bh-scrollbar-shadow__content');
    expect(top.content.style.background).toBe(
      'linear-gradient(to top, rgba(0, 0, 0, 0), rgb(1, 2, 3))',
    );
    expect(bottom.content.style.background).toBe(
      'linear-gradient(to bottom, rgba(0, 0, 0, 0), rgb(4, 5, 6))',
    );
  });
});

describe('scrollbar styled parts', () => {
  test('ScrollbarStyled, ScrollbarContent and ScrollbarShadows render the classes', () => {
    const { container } = customRender(
      <ScrollbarStyled
        $overflow="visible"
        className="custom"
      >
        <ScrollbarContent
          $variant="secondary"
          $size={6}
          $disabled={false}
          $overflow="auto"
          style={{ color: 'red' }}
        />
        <ScrollbarContent
          $variant="secondary"
          $size={12}
          $disabled={false}
          $overflow="visible"
          style={{ color: 'red' }}
        />
        <ScrollbarProvider
          scrollbarSize={6}
          setScroll={() => {}}
          disabled={false}
          isLeft
          isRight={false}
          isTop={false}
          isBottom={false}
        >
          <ScrollbarShadows>
            <ScrollbarShadow side="left" />
          </ScrollbarShadows>
        </ScrollbarProvider>
      </ScrollbarStyled>,
    );
    const wrapper = container.firstElementChild as HTMLElement;
    const [content, sized, layer] = Array.from(
      wrapper.children,
    ) as HTMLElement[];

    expect(wrapper).toHaveClass(
      'bh-scrollbar__wrapper',
      'bh-scrollbar__wrapper-visible',
      'custom',
    );
    expect(content).toHaveClass(
      'bh-scrollbar',
      'bh-scrollbar__enabled',
      'bh-scrollbar__secondary',
      'bh-scrollbar__size-6',
    );
    expect(content.getAttribute('style')).toBe('color: red;');
    expect(sized).toHaveClass('bh-scrollbar__visible');
    expect(sized).not.toHaveClass('bh-scrollbar__size-6');
    expect(sized.style.color).toBe('red');
    expect(sized.style.getPropertyValue('--bothub-scrollbar-size')).toBe(
      scaleValue('width', '12px'),
    );
    expect(layer).toHaveClass('bh-scrollbar__shadows');
    expect(layer.firstElementChild).toHaveClass(
      'bh-scrollbar-shadow',
      'bh-scrollbar-shadow__left',
    );
  });

  test('the styled parts as selectors select the elements of every Scrollbar', () => {
    const rules = css`
      > ${ScrollbarContent} {
        padding: 0;
      }
      ${ScrollbarStyled} {
        width: 100%;
      }
      ${ScrollbarShadows} {
        opacity: 0;
      }
    `.join('');

    expect(rules).toContain('> .bh-scrollbar {');
    expect(rules).toContain('.bh-scrollbar__wrapper {');
    expect(rules).toContain('.bh-scrollbar__shadows {');
    expect(String(ScrollbarContent)).toBe('.bh-scrollbar');
    expect(String(ScrollbarStyled)).toBe('.bh-scrollbar__wrapper');
  });

  test('styled-components renders no CSS for a Scrollbar and its shadows', () => {
    const sheet = new ServerStyleSheet();
    try {
      renderToString(
        sheet.collectStyles(
          <>
            <Scrollbar
              variant="secondary"
              size={9}
              scrollShadows={{
                top: <ScrollbarShadow side="top" />,
                bottom: <ScrollbarShadow side="bottom" />,
              }}
            >
              text
            </Scrollbar>
            <Scrollbar disabled>text</Scrollbar>
          </>,
        ),
      );

      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
