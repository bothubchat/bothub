import { describe, test, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet, styled } from 'styled-components';
import { customRender, TestProvider } from '@/ui/tests';
import { Switch } from './index';
import classes from './styles.module.scss';

describe('Switch', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  test('toggles by itself when no value is passed', () => {
    const onChange = vi.fn();
    customRender(
      <Switch
        label="Notifications"
        onChange={onChange}
      />,
    );
    const input = screen.getByLabelText('Notifications') as HTMLInputElement;

    expect(input.checked).toBe(false);
    fireEvent.click(input);
    expect(input.checked).toBe(true);
    expect(onChange).toHaveBeenLastCalledWith(true);
  });

  test('does not warn when the parent starts controlling it', () => {
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    const { rerender } = customRender(<Switch label="Notifications" />);

    rerender(
      <TestProvider>
        <Switch
          label="Notifications"
          value
        />
      </TestProvider>,
    );

    const input = screen.getByLabelText('Notifications') as HTMLInputElement;
    expect(input.checked).toBe(true);
    expect(consoleError).not.toHaveBeenCalled();
  });

  test('keeps the input focusable', () => {
    customRender(<Switch label="Notifications" />);
    const input = screen.getByLabelText('Notifications');

    input.focus();
    expect(document.activeElement).toBe(input);
  });

  test('the classes are those of the SCSS module', () => {
    expect(classes).toEqual({
      root: 'bh-switch',
      input: 'bh-switch__input',
      toggle: 'bh-switch__toggle',
      label: 'bh-switch__label',
    });
  });

  test('renders the input, the toggle label and the text label', () => {
    const { container } = customRender(
      <Switch
        id="switch"
        label="Notifications"
      />,
    );
    const root = container.firstElementChild!;
    const [input, toggle, text] = Array.from(root.children);

    expect(root.tagName).toBe('DIV');
    expect(root.getAttribute('class')).toBe('bh-switch');
    expect(input.tagName).toBe('INPUT');
    expect(input).toHaveAttribute('type', 'checkbox');
    expect(input).toHaveAttribute('id', 'switch');
    expect(input.getAttribute('class')).toBe('bh-switch__input');
    expect(toggle.tagName).toBe('LABEL');
    expect(toggle.getAttribute('class')).toBe('bh-switch__toggle');
    expect(toggle).toHaveAttribute('for', 'switch');
    expect(toggle.textContent).toBe('');
    expect(text.tagName).toBe('LABEL');
    expect(text.getAttribute('class')).toBe('bh-switch__label');
    expect(text).toHaveAttribute('for', 'switch');
    expect(text.textContent).toBe('Notifications');
  });

  test('without a label there is only the toggle', () => {
    const { container } = customRender(<Switch />);

    expect(container.firstElementChild!.children).toHaveLength(2);
  });

  test('className goes to the wrapper, the rest to the input', () => {
    const { container } = customRender(
      <Switch
        className="custom"
        name="notifications"
        style={{ opacity: 0.5 }}
        disabled
      />,
    );
    const root = container.firstElementChild!;
    const input = root.querySelector('input')!;

    expect(root.getAttribute('class')).toBe('bh-switch custom');
    expect(input).toHaveAttribute('name', 'notifications');
    expect(input.style.opacity).toBe('0.5');
    expect(input).toBeDisabled();
  });

  test('a styled() wrapper adds its class to the wrapper', () => {
    const Wrapped = styled(Switch)`
      flex-direction: row-reverse;
    `;
    const { container } = customRender(<Wrapped label="Notifications" />);
    const root = container.firstElementChild!;

    expect(root).toHaveClass('bh-switch');
    expect(root.classList.length).toBeGreaterThan(1);
    expect(root.lastElementChild).toHaveClass('bh-switch__label');
    expect(container.querySelector('[theme]')).toBeNull();
  });

  test('renders no styled-components CSS of its own', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(<Switch label="Notifications" />),
      );

      expect(html).toContain('bh-switch__toggle');
      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
