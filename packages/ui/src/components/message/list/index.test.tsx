import { createRef } from 'react';
import { describe, test, expect, afterEach, beforeEach, vi } from 'vitest';
import { cleanup, screen } from '@testing-library/react';
import { styled } from 'styled-components';
import { customRender, trackGlobalListeners } from '@/ui/tests';
import { Message } from '@/ui/components/message';
import { ScrollbarContent } from '@/ui/components/scrollbar';
import {
  SidebarChat,
  SidebarDropdownItem,
  SidebarListActions,
  SidebarProvider,
} from '@/ui/components/sidebar';
import { Messages, MessagesRef } from '.';
import classes from './styles.module.scss';

class ResizeObserverMock {
  observe() {}

  unobserve() {}

  disconnect() {}
}

// Сайдбар на 20 чатов с меню и лента из 20 сообщений с подсказками действий
const TypicalChat = () => (
  <>
    <SidebarProvider
      isOpen
      isEdit={false}
      scrollbarElement={null}
      setIsEdit={() => {}}
      setIsOpen={() => {}}
    >
      {Array.from({ length: 20 }, (_, index) => (
        <SidebarChat
          key={index}
          id={`chat-${index}`}
          name={`Chat ${index}`}
          actions={
            <SidebarListActions>
              <SidebarDropdownItem>Rename</SidebarDropdownItem>
              <SidebarDropdownItem>Delete</SidebarDropdownItem>
            </SidebarListActions>
          }
        />
      ))}
    </SidebarProvider>
    <Messages>
      {Array.from({ length: 20 }, (_, index) => (
        <Message
          key={index}
          id={`message-${index}`}
          variant={index % 2 === 0 ? 'user' : 'assistant'}
          content={`Message ${index}`}
          copyTooltipLabel="Copy"
          updateTooltipLabel="Regenerate"
          copyPlainText="Copy as text"
          editText="Edit"
          deleteText="Delete"
          onCopy={() => {}}
          onEdit={() => {}}
          onDelete={() => {}}
          onUpdate={() => {}}
        >
          {`Message ${index}`}
        </Message>
      ))}
    </Messages>
  </>
);

describe('Messages', () => {
  beforeEach(() => {
    vi.stubGlobal('ResizeObserver', ResizeObserverMock);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  test('exposes the scroll element through the ref', () => {
    const ref = createRef<MessagesRef>();
    customRender(
      <Messages ref={ref}>
        <div>Hello</div>
      </Messages>,
    );

    expect(ref.current?.element?.contains(screen.getByText('Hello'))).toBe(
      true,
    );
  });

  test('scrolls to the bottom through the ref', () => {
    const ref = createRef<MessagesRef>();
    customRender(
      <Messages ref={ref}>
        <div>Hello</div>
      </Messages>,
    );
    const element = ref.current!.element as HTMLElement;
    Object.defineProperty(element, 'scrollHeight', { value: 500 });

    ref.current!.setScroll();

    expect(element.scrollTop).toBe(500);
  });

  test('a typical chat keeps global listeners only for the feed', () => {
    const countListeners = trackGlobalListeners([
      'blur',
      'click',
      'mouseleave',
      'resize',
      'scroll',
    ]);

    customRender(<TypicalChat />);

    // resize слушают только глобальные стили провайдера: Scrollbar ленты
    // следит за размером через ResizeObserver
    expect(countListeners()).toEqual({ 'window resize': 1 });
  });

  test('has the classes of its module and of its Scrollbar', () => {
    const { container } = customRender(
      <Messages
        className="custom"
        scrollButton
      >
        <div>Hello</div>
      </Messages>,
    );
    const root = container.firstElementChild!;
    const scroller = root.firstElementChild!;
    const feed = scroller.firstElementChild!;

    expect(root.className).toBe('bh-message-list custom');
    expect(root).toHaveAttribute('data-openreplay-masked');
    expect(scroller).toHaveClass(
      'bh-scrollbar',
      'bh-scrollbar__secondary',
      classes.scroller,
    );
    // The CSS of Scrollbar comes first (index.tsx).
    expect(getComputedStyle(scroller).height).toBe('100%');
    expect(feed.className).toBe(classes.container);
    expect([...feed.children].map(({ className }) => className)).toEqual([
      classes.list,
      classes.start,
    ]);
    expect(root.lastElementChild!.getAttribute('data-test')).toBe(
      'scroll-button',
    );
  });

  test('fullWidth is a class', () => {
    const { container } = customRender(<Messages fullWidth />);

    expect(container.querySelector(`.${classes.container}`)!.className).toBe(
      `${classes.container} ${classes['full-width']}`,
    );
  });

  // client: the padding of the scrolling element and the place of the button;
  // nextjs-client: the scrolling element by its part.
  test('the overrides of the apps select its parts', () => {
    const ClientMessages = styled(Messages)`
      > :first-child {
        opacity: 0.5;
      }
      [data-test='scroll-button'] {
        opacity: 0.6;
      }
    `;
    const NextMessages = styled(Messages)`
      > ${ScrollbarContent} {
        opacity: 0.7;
      }
    `;
    const { container } = customRender(
      <>
        <ClientMessages scrollButton />
        <NextMessages />
      </>,
    );
    const [client, next] = Array.from(container.children);

    expect(getComputedStyle(client.firstElementChild!).opacity).toBe('0.5');
    expect(getComputedStyle(client.lastElementChild!).opacity).toBe('0.6');
    expect(getComputedStyle(next.firstElementChild!).opacity).toBe('0.7');
  });
});
