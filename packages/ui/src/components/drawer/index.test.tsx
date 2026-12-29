import { describe, test, expect, afterEach, beforeEach, vi } from 'vitest';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { ServerStyleSheet } from 'styled-components';
import { customRender, TestProvider } from '@/ui/tests';
import { Drawer } from './index';
import classes from './styles.module.scss';

describe('Drawer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  test('does not call onClose without a user action', () => {
    const { rerender } = customRender(
      <Drawer
        open={false}
        onClose={() => {}}
      />,
    );

    const onClose = vi.fn();
    rerender(
      <TestProvider>
        <Drawer
          open={false}
          onClose={onClose}
        />
      </TestProvider>,
    );
    rerender(
      <TestProvider>
        <Drawer
          open={false}
          onClose={() => onClose()}
        />
      </TestProvider>,
    );
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(onClose).not.toHaveBeenCalled();
  });

  test('closes from the close button and Escape after the transition', () => {
    const onClose = vi.fn();
    customRender(
      <Drawer
        open
        title="Settings"
        onClose={onClose}
      >
        Content
      </Drawer>,
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(screen.getByLabelText('Settings')).toBe(dialog);
    expect(dialog.classList.contains('_opened')).toBe(true);

    fireEvent.keyUp(document.body, { key: 'Escape' });
    expect(dialog.classList.contains('_opened')).toBe(false);
    expect(onClose).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('ignores Escape while closed', () => {
    const onClose = vi.fn();
    customRender(
      <Drawer
        open={false}
        onClose={onClose}
      />,
    );

    fireEvent.keyUp(document.body, { key: 'Escape' });
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(onClose).not.toHaveBeenCalled();
  });

  test('unlocks the page scroll on unmount', () => {
    const { unmount } = customRender(<Drawer open>Content</Drawer>);
    expect(document.body.classList.contains('lock-scroll')).toBe(true);

    unmount();
    expect(document.body.classList.contains('lock-scroll')).toBe(false);
  });

  test('the classes are those of the SCSS module', () => {
    expect(classes).toEqual({
      overlay: 'bh-drawer__overlay',
      root: 'bh-drawer',
      header: 'bh-drawer__header',
      'close-button': 'bh-drawer__close-button',
      content: 'bh-drawer__content',
    });
  });

  test('renders the overlay and the panel into the body with their classes', () => {
    customRender(
      <Drawer
        open
        title="Settings"
      >
        Content
      </Drawer>,
    );
    const dialog = screen.getByRole('dialog');
    const overlay = dialog.previousElementSibling!;
    const [header, content] = Array.from(dialog.children);
    const [title, closeButton] = Array.from(header.children);

    expect(dialog.parentElement).toBe(document.body);
    expect(overlay.className).toBe('bh-drawer__overlay _opened');
    expect(dialog.className).toBe('bh-drawer _opened');
    expect(header.className).toBe('bh-drawer__header');
    expect(title).toHaveClass(
      'bh-typography',
      'bh-typography__body-xl-semibold',
    );
    expect(title.textContent).toBe('Settings');
    expect(closeButton.tagName).toBe('BUTTON');
    expect(closeButton.className).toBe('bh-drawer__close-button');
    expect(closeButton).toHaveAttribute('type', 'button');
    expect(closeButton.firstElementChild).toHaveClass('bh-icon');
    expect(content.className).toBe('bh-drawer__content');
    expect(content.textContent).toBe('Content');
  });

  test('without a title the header holds only the close button', () => {
    customRender(<Drawer open />);
    const dialog = screen.getByRole('dialog');

    expect(dialog).not.toHaveAttribute('aria-labelledby');
    expect(dialog.firstElementChild!.childElementCount).toBe(1);
  });

  test('`_opened` leaves both parts first, the overlay click closes after the transition', () => {
    const onClose = vi.fn();
    customRender(
      <Drawer
        open
        onClose={onClose}
      />,
    );
    const dialog = screen.getByRole('dialog');
    const overlay = dialog.previousElementSibling!;

    fireEvent.click(overlay);
    expect(overlay.className).toBe('bh-drawer__overlay');
    expect(dialog.className).toBe('bh-drawer');
    expect(onClose).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      render(
        sheet.collectStyles(
          <Drawer
            open
            title="Settings"
          >
            Content
          </Drawer>,
        ),
      );

      expect(screen.getByRole('dialog')).toHaveClass('bh-drawer');
      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
