import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { styled } from 'styled-components';
import { customRender } from '@/ui/tests';
import { MessageButton, MessageButtons } from '.';
import classes from './styles.module.scss';
import listClasses from './list/styles.module.scss';

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}

      disconnect() {}
    },
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('MessageButton', () => {
  test('is a small secondary Button with a class of its own', () => {
    const onClick = vi.fn();
    customRender(
      <MessageButton
        className="custom"
        onClick={onClick}
      >
        Continue
      </MessageButton>,
    );
    const button = screen.getByRole('button');
    fireEvent.click(button);

    expect(classes.root).toBe('bh-message-button');
    expect(button).toHaveClass(
      'bh-button',
      'bh-button__secondary',
      'bh-button__small',
      classes.root,
      'custom',
    );
    expect(getComputedStyle(button).flexShrink).toBe('0');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  // nextjs-client: the button of the feedback form.
  test('styled() extends it, a component selector selects it', () => {
    const Styled = styled(MessageButton)<{ $active?: boolean }>`
      ${({ $active }) => $active && 'opacity: 0.5;'}
    `;
    const Selector = styled.div`
      ${MessageButton} {
        outline-width: 3px;
      }
    `;
    customRender(
      <Selector>
        <Styled $active>Like</Styled>
      </Selector>,
    );
    const style = getComputedStyle(screen.getByRole('button'));

    expect(style.opacity).toBe('0.5');
    expect(style.outlineWidth).toBe('3px');
  });
});

describe('MessageButtons', () => {
  const renderButtons = (
    props: React.ComponentProps<typeof MessageButtons> = {},
  ) => {
    const { container } = customRender(
      <MessageButtons {...props}>
        <MessageButton>Continue</MessageButton>
      </MessageButtons>,
    );
    return container.firstElementChild as HTMLElement;
  };

  test('has the classes of its module and of its Scrollbar', () => {
    const root = renderButtons({
      className: 'custom',
      style: { opacity: 0.5 },
      title: 'buttons',
    });
    const wrapper = root.firstElementChild!;
    const scroller = wrapper.firstElementChild!;

    expect(listClasses.root).toBe('bh-message-button-list');
    expect(root.className).toBe(`${listClasses.root} custom`);
    expect(root.style.opacity).toBe('0.5');
    expect(root.title).toBe('buttons');
    expect(wrapper.className).toBe('bh-scrollbar__wrapper');
    expect(scroller).toHaveClass(
      'bh-scrollbar',
      'bh-scrollbar__secondary',
      listClasses.scroller,
    );
    expect(scroller.firstElementChild!.className).toBe(listClasses.content);
  });

  // The CSS of Scrollbar comes first (list/index.tsx).
  test('its rules win over the ones of Scrollbar', () => {
    const scroller = renderButtons().querySelector(`.${listClasses.scroller}`)!;

    expect(getComputedStyle(scroller).width).toBe('100%');
    expect(getComputedStyle(scroller).overflowY).toBe('hidden');
  });

  test('a styled() wrapper adds its class and picks the element', () => {
    const Styled = styled(MessageButtons)`
      opacity: 0.5;
    `;
    const { container } = customRender(<Styled forwardedAs="section" />);
    const root = container.firstElementChild!;

    expect(root.tagName).toBe('SECTION');
    expect(root).toHaveClass(listClasses.root);
    expect(getComputedStyle(root).opacity).toBe('0.5');
  });

  test('`scrollShadows` change the default shadows', () => {
    const shadowOf = (
      scrollShadows?: React.ComponentProps<
        typeof MessageButtons
      >['scrollShadows'],
    ) => {
      const root = renderButtons({ scrollShadows });
      const scroller = root.querySelector(`.${listClasses.scroller}`)!;
      Object.defineProperties(scroller, {
        clientWidth: { configurable: true, value: 300 },
        scrollWidth: { configurable: true, value: 900 },
      });
      fireEvent.scroll(scroller);
      const shadow = root.querySelector<HTMLElement>(
        '.bh-scrollbar-shadow__content',
      )!;
      cleanup();
      return shadow.getAttribute('style');
    };

    expect(shadowOf()).toContain('var(--bothub-colors-gray-scale-gray4)');
    expect(shadowOf({ side: 'right', color: '#ff0000' })).toMatch(
      /rgb\(255, 0, 0\)|#ff0000/,
    );
  });
});
