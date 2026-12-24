import { describe, test, expect, afterEach, beforeEach, vi } from 'vitest';
import {
  act,
  cleanup,
  fireEvent,
  screen,
  waitFor,
} from '@testing-library/react';
import React, { useState } from 'react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet, styled } from 'styled-components';
import { customRender, TestProvider } from '@/ui/tests';
import { Menu } from '@/ui/components/menu';
import { Modal, ModalWindow } from './index';
import classes from './styles.module.scss';
import windowClasses from './modal-window/styles.module.scss';

// jsdom has no ResizeObserver
class ResizeObserverStub {
  observe() {}

  unobserve() {}

  disconnect() {}
}

const pressEscape = () => {
  fireEvent.keyUp(document.activeElement ?? document.body, {
    key: 'Escape',
  });
};

describe('Modal', () => {
  beforeEach(() => {
    vi.stubGlobal('ResizeObserver', ResizeObserverStub);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  test('keeps the dialog mounted until the close animation ends', async () => {
    const onExited = vi.fn();
    const { rerender } = customRender(
      <Modal
        open
        title="Title"
        onExited={onExited}
      />,
    );
    await screen.findByRole('dialog');

    rerender(
      <TestProvider>
        <Modal
          open={false}
          title="Title"
          onExited={onExited}
        />
      </TestProvider>,
    );

    // Still there while the leave animation plays
    expect(screen.queryByRole('dialog')).not.toBeNull();

    await waitFor(() => expect(onExited).toHaveBeenCalledTimes(1), {
      timeout: 2000,
    });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('closes only the topmost layer on Escape', async () => {
    const onModalClose = vi.fn();

    customRender(
      <Modal
        open
        title="Title"
        onClose={onModalClose}
      >
        <Menu
          defaultOpen
          buttonLabel="Actions"
        >
          Menu content
        </Menu>
      </Modal>,
    );
    await screen.findByText('Menu content');

    pressEscape();
    await waitFor(() => expect(screen.queryByText('Menu content')).toBeNull());
    expect(onModalClose).not.toHaveBeenCalled();

    pressEscape();
    expect(onModalClose).toHaveBeenCalledTimes(1);
  });

  test('moves focus into the dialog and gives it back on close', async () => {
    const Example = () => {
      const [open, setOpen] = useState(false);

      return (
        <>
          <button
            type="button"
            onClick={() => setOpen(true)}
          >
            Open
          </button>
          <Modal
            open={open}
            title="Title"
            closeAriaLabel="Close"
            onClose={() => setOpen(false)}
          />
        </>
      );
    };
    customRender(<Example />);

    const opener = screen.getByText('Open');
    opener.focus();
    fireEvent.click(opener);

    const dialog = await screen.findByRole('dialog');
    expect(dialog.contains(document.activeElement)).toBe(true);

    const close = screen.getByLabelText('Close');
    expect(close.getAttribute('type')).toBe('button');
    act(() => {
      close.click();
    });

    expect(document.activeElement).toBe(opener);
  });

  test('the classes are those of the SCSS modules', () => {
    expect(classes).toEqual({
      root: 'bh-modal',
      scroll: 'bh-modal__scroll',
      'align-flex-start': 'bh-modal__align-flex-start',
      closing: 'bh-modal__closing',
    });
    expect(windowClasses).toEqual({
      root: 'bh-modal-modal-window',
      body: 'bh-modal-modal-window__body',
      title: 'bh-modal-modal-window__title',
      'close-button': 'bh-modal-modal-window__close-button',
      'body-content': 'bh-modal-modal-window__body-content',
      'body-scrollbar': 'bh-modal-modal-window__body-scrollbar',
      content: 'bh-modal-modal-window__content',
    });
  });

  test('renders the layer with the backdrop and the window into the portal', async () => {
    customRender(
      <Modal
        open
        title="Title"
      >
        Content
      </Modal>,
    );
    const dialog = await screen.findByRole('dialog');
    const layer = dialog.parentElement!;

    expect(layer.parentElement!.id).toBe('bothub_portal');
    expect(layer.tagName).toBe('DIV');
    expect(layer.className).toBe('bh-modal');
    expect(layer.firstElementChild).toHaveClass('bh-backdrop');
    expect(dialog.className).toBe('bh-modal-modal-window');
  });

  test('without a backdrop the layer holds only the window', async () => {
    customRender(
      <Modal
        open
        hasBackdrop={false}
      />,
    );
    const dialog = await screen.findByRole('dialog');

    expect(dialog.parentElement!.childElementCount).toBe(1);
  });

  test('the layer is a Scrollbar with scrollModal, aligned to the top for a tall window', async () => {
    const getBoundingClientRect = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue({ height: window.innerHeight + 100 } as DOMRect);
    try {
      customRender(
        <Modal
          open
          scrollModal
        />,
      );
      const dialog = await screen.findByRole('dialog');
      const layer = dialog.parentElement!;

      await waitFor(() =>
        expect(layer).toHaveClass('bh-modal__align-flex-start'),
      );
      expect(layer).toHaveClass('bh-scrollbar', 'bh-modal', 'bh-modal__scroll');
      // Its own `position: fixed` over the `position: relative` of the
      // Scrollbar, whose CSS comes first.
      expect(getComputedStyle(layer).position).toBe('fixed');
      expect(getComputedStyle(layer).overflow).toBe('auto');
    } finally {
      getBoundingClientRect.mockRestore();
    }
  });

  test('without scrollModal a tall window stays centered', async () => {
    const getBoundingClientRect = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue({ height: window.innerHeight + 100 } as DOMRect);
    try {
      customRender(<Modal open />);
      const dialog = await screen.findByRole('dialog');

      expect(dialog.parentElement!.className).toBe('bh-modal');
    } finally {
      getBoundingClientRect.mockRestore();
    }
  });

  test('the layer lets the clicks through while closing', async () => {
    const { rerender } = customRender(<Modal open />);
    const dialog = await screen.findByRole('dialog');

    rerender(
      <TestProvider>
        <Modal open={false} />
      </TestProvider>,
    );

    expect(dialog.parentElement).toHaveClass('bh-modal', 'bh-modal__closing');
  });

  test('a styled(Modal) wrapper styles the window', async () => {
    const Wrapped = styled(Modal)`
      max-width: 300px;
    `;
    customRender(<Wrapped open />);
    const dialog = await screen.findByRole('dialog');

    expect(dialog).toHaveClass('bh-modal-modal-window');
    expect(dialog.classList.length).toBeGreaterThan(1);
  });
});

describe('ModalWindow', () => {
  beforeEach(() => {
    vi.stubGlobal('ResizeObserver', ResizeObserverStub);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  test('renders the parts with their classes', () => {
    customRender(
      <ModalWindow
        open
        title="Title"
        closeAriaLabel="Close"
      >
        Content
      </ModalWindow>,
    );
    const dialog = screen.getByRole('dialog');
    const [body] = Array.from(dialog.children);
    const [title, closeButton, bodyContent] = Array.from(body.children);

    expect(dialog.tagName).toBe('DIV');
    expect(dialog.className).toBe('bh-modal-modal-window');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('tabindex', '-1');
    expect(body.className).toBe('bh-modal-modal-window__body');
    expect(title.tagName).toBe('SPAN');
    expect(title).toHaveClass(
      'bh-typography',
      'bh-typography__body-m-medium',
      'bh-modal-modal-window__title',
    );
    expect(dialog).toHaveAttribute('aria-labelledby', title.id);
    expect(closeButton.tagName).toBe('BUTTON');
    expect(closeButton.className).toBe('bh-modal-modal-window__close-button');
    expect(closeButton).toHaveAttribute('type', 'button');
    expect(closeButton).toHaveAttribute('data-test', 'close modal');
    expect(closeButton).toBe(screen.getByLabelText('Close'));
    expect(closeButton.firstElementChild).toHaveClass(
      'bh-icon',
      'bh-icon__size-24',
    );
    expect(bodyContent.className).toBe('bh-modal-modal-window__body-content');
    expect(bodyContent.firstElementChild!.className).toBe(
      'bh-modal-modal-window__content',
    );
    expect(bodyContent.textContent).toBe('Content');
  });

  test('a title node, images, hideCloseButton and aria-label', () => {
    customRender(
      <ModalWindow
        open
        title={<h3>Node</h3>}
        images={<img alt="" />}
        hideCloseButton
        aria-label="Label"
      />,
    );
    const dialog = screen.getByRole('dialog');
    const [image, body] = Array.from(dialog.children);

    expect(image.tagName).toBe('IMG');
    expect(body.firstElementChild!.tagName).toBe('H3');
    expect(dialog.querySelector('button')).toBeNull();
    expect(dialog).toHaveAttribute('aria-label', 'Label');
    expect(dialog).not.toHaveAttribute('aria-labelledby');
  });

  test('with scrollbar the content is in a secondary Scrollbar with shadows', () => {
    customRender(
      <ModalWindow
        open
        scrollbar
      >
        Content
      </ModalWindow>,
    );
    const content = screen
      .getByText('Content')
      .closest('.bh-modal-modal-window__content')!;
    const scrolling = content.parentElement!;

    expect(scrolling).toHaveClass(
      'bh-scrollbar',
      'bh-scrollbar__secondary',
      'bh-modal-modal-window__body-scrollbar',
    );
    expect(scrolling.parentElement).toHaveClass('bh-scrollbar__wrapper');
    expect(scrolling.parentElement!.parentElement).toHaveClass(
      'bh-modal-modal-window__body-content',
    );
    // Over the `width` / `height: inherit` of the Scrollbar, whose CSS comes
    // first.
    const style = getComputedStyle(scrolling);
    expect(style.display).toBe('flex');
    expect(style.width).toBe('100%');
    expect(style.height).toBe('100%');
  });

  test('passes className and ref to the window, a styled() wrapper adds its class', () => {
    const ref = React.createRef<HTMLDivElement>();
    const Wrapped = styled(ModalWindow)`
      max-width: 300px;
    `;
    customRender(
      <>
        <ModalWindow
          ref={ref}
          open
          className="custom"
          aria-label="First"
        />
        <Wrapped
          open
          aria-label="Second"
        />
      </>,
    );
    const first = screen.getByLabelText('First');
    const second = screen.getByLabelText('Second');

    expect(ref.current).toBe(first);
    expect(first.className).toBe('bh-modal-modal-window custom');
    expect(second).toHaveClass('bh-modal-modal-window');
    expect(second.classList.length).toBeGreaterThan(1);
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(
          <>
            <ModalWindow
              open
              title="Title"
            >
              Content
            </ModalWindow>
            <ModalWindow
              open
              scrollbar
            >
              Content
            </ModalWindow>
          </>,
        ),
      );

      expect(html).toContain('bh-modal-modal-window__title');
      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
