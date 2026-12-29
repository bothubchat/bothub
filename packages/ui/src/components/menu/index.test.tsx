import { describe, test, expect, afterEach, beforeEach, vi } from 'vitest';
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import {
  ServerStyleSheet,
  styled,
  ThemeProvider as StyledThemeProvider,
} from 'styled-components';
import { customRender } from '@/ui/tests';
import { standardDark } from '@/ui/theme';
import { Menu } from './index';
import classes from './styles.module.scss';

describe('Menu', () => {
  const observe = vi.fn();

  beforeEach(() => {
    // jsdom has no ResizeObserver
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = observe;

        unobserve() {}

        disconnect() {}
      },
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    observe.mockClear();
  });

  test('follows the trigger when rendered in a portal', async () => {
    customRender(<Menu buttonLabel="Actions">Menu content</Menu>);

    fireEvent.click(screen.getByText('Actions'));
    const content = await screen.findByText('Menu content');

    // The content mounts a render after the menu opens, the observer must
    // still be attached to it
    await waitFor(() => {
      expect(observe.mock.calls.some(([target]) => target === content)).toBe(
        true,
      );
    });
  });

  test('closes on Escape', async () => {
    const onOpenChange = vi.fn();
    customRender(
      <Menu
        defaultOpen
        buttonLabel="Actions"
        onOpenChange={onOpenChange}
      >
        Menu content
      </Menu>,
    );
    await screen.findByText('Menu content');

    fireEvent.keyUp(document.body, { key: 'Escape' });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  test('the classes are those of the SCSS module', () => {
    expect(Object.entries(classes)).toEqual(
      Object.keys(classes).map((name) => [
        name,
        name === 'root' ? 'bh-menu' : `bh-menu__${name}`,
      ]),
    );
  });

  test('renders the root, the trigger and the content with their classes', async () => {
    const { container } = customRender(
      <Menu
        defaultOpen
        disablePortal
        buttonLabel="Actions"
        className="custom"
        style={{ marginTop: 4 }}
        data-testid="menu"
      >
        Menu content
      </Menu>,
    );
    const root = screen.getByTestId('menu');
    const [trigger, content] = Array.from(root.children) as HTMLElement[];

    expect(root).toBe(container.firstElementChild);
    expect(root.tagName).toBe('DIV');
    expect(root.getAttribute('class')).toBe('bh-menu custom');
    expect(root.style.marginTop).toBe('4px');
    expect(trigger.getAttribute('class')).toBe('bh-menu__trigger');
    expect(trigger.firstElementChild).toHaveClass('bh-button');

    // Hidden until positioned: jsdom has no sizes.
    expect(content.getAttribute('role')).toBe('menu');
    expect(content.getAttribute('class')).toBe(
      'bh-menu__content bh-menu__content-absolute',
    );
    const scrollbar = content.firstElementChild as HTMLElement;
    expect(scrollbar).toHaveClass(
      'bh-scrollbar',
      'bh-scrollbar__secondary',
      'bh-menu__scrollbar',
    );
    const inner = scrollbar.firstElementChild as HTMLElement;
    expect(inner.getAttribute('class')).toBe('bh-menu__inner');
    expect(inner.textContent).toBe('Menu content');
  });

  test('the content is visible once positioned, in the portal by default', async () => {
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(100);
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(50);
    customRender(
      <>
        <Menu
          defaultOpen
          position="right"
          buttonLabel="Right"
        >
          Right content
        </Menu>
        <Menu
          defaultOpen
          position="center"
          buttonLabel="Center"
        >
          Center content
        </Menu>
      </>,
    );

    const right = (await screen.findByText('Right content')).closest(
      '[role="menu"]',
    )!;
    const center = screen.getByText('Center content').closest('[role="menu"]')!;

    expect(right.closest('.bh-portal')).not.toBeNull();
    await waitFor(() =>
      expect(right.getAttribute('class')).toBe(
        'bh-menu__content bh-menu__content-visible bh-menu__content-right',
      ),
    );
    expect(center.getAttribute('class')).toBe(
      'bh-menu__content bh-menu__content-visible bh-menu__content-center',
    );
    expect((right as HTMLElement).style.top).not.toBe('');
  });

  test('a styled() wrapper adds its class to the root, `forwardedAs` picks its element', () => {
    const Wrapped = styled(Menu)`
      margin: 1px;
    `;
    customRender(
      <Wrapped
        forwardedAs="section"
        buttonLabel="Actions"
        data-testid="menu"
      >
        Menu content
      </Wrapped>,
    );
    const root = screen.getByTestId('menu');

    expect(root.tagName).toBe('SECTION');
    expect(root).toHaveClass('bh-menu');
    expect(root.classList.length).toBeGreaterThan(1);
    expect(root.hasAttribute('forwardedAs')).toBe(false);
    expect(root.hasAttribute('theme')).toBe(false);
  });

  test('renders no styled-components CSS of its own', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(
          // Without the root ThemeProvider, whose global style is
          // styled-components CSS of its own.
          <StyledThemeProvider theme={standardDark}>
            <Menu buttonLabel="Closed">Content</Menu>
            <Menu
              defaultOpen
              disablePortal
              buttonLabel="Open"
            >
              Content
            </Menu>
          </StyledThemeProvider>,
        ),
      );

      expect(html).toContain('bh-menu__content');
      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
