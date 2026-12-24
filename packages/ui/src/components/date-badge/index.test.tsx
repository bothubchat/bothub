import { describe, test, expect, afterEach, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet, styled } from 'styled-components';
import { customRender, TestProvider } from '@/ui/tests';
import { DateBadge } from './index';
import classes from './styles.module.scss';

describe('DateBadge', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  test('switches between an empty and a set date', () => {
    // React reports a changed hook order through console.error.
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    const { container, rerender } = customRender(
      <DateBadge
        date={null}
        locale="en"
      />,
    );

    expect(container.textContent).toBe('');

    rerender(
      <TestProvider>
        <DateBadge
          date="2024-03-05T12:00:00Z"
          locale="en"
        />
      </TestProvider>,
    );
    expect(container.textContent).toContain('2024');

    rerender(
      <TestProvider>
        <DateBadge
          date={null}
          locale="en"
        />
      </TestProvider>,
    );
    expect(container.textContent).toBe('');
    expect(consoleError).not.toHaveBeenCalled();
  });

  test('the classes are those of the SCSS module', () => {
    expect(classes).toEqual({
      root: 'bh-date-badge',
      text: 'bh-date-badge__text',
    });
  });

  test('a pill with a Typography text', () => {
    const { container, getByText } = render(
      <DateBadge
        date="2024-03-05T12:00:00Z"
        locale="en"
      />,
    );
    const root = container.firstElementChild!;

    expect(root.tagName).toBe('DIV');
    expect(root.getAttribute('class')).toBe('bh-date-badge');
    const text = getByText(/2024/);
    expect(text.parentElement).toBe(root);
    expect(text.tagName).toBe('SPAN');
    expect(text).toHaveClass(
      'bh-typography',
      'bh-typography__body-m-medium',
      'bh-date-badge__text',
    );
  });

  test('a styled() wrapper still renders it', () => {
    // Like MessagesDateBadge in the client app: DateBadge has never taken a
    // className.
    const Wrapped = styled(DateBadge)``;
    const { container } = customRender(
      <Wrapped
        date="2024-03-05T12:00:00Z"
        locale="ru"
      />,
    );

    expect(container.firstElementChild!.getAttribute('class')).toBe(
      'bh-date-badge',
    );
    expect(container.textContent).toContain('2024');
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(
          <DateBadge
            date="2024-03-05T12:00:00Z"
            locale="en"
          />,
        ),
      );

      expect(html).toContain('bh-date-badge__text');
      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
