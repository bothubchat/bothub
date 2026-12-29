import { describe, test, expect, afterEach, beforeEach, vi } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import {
  ServerStyleSheet,
  ThemeProvider as StyledThemeProvider,
} from 'styled-components';
import { customRender, TestProvider } from '@/ui/tests';
import { standardDark, standardLight } from '@/ui/theme';
import { ColorPicker } from './index';
import classes from './styles.module.scss';
import menuClasses from './menu/styles.module.scss';

// The first selector sits in the saturation/brightness area
const getArea = () =>
  document.querySelector<HTMLElement>('[style*="--selector-x"]')!
    .parentElement!;

describe('ColorPicker', () => {
  beforeEach(() => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 100,
      bottom: 100,
      width: 100,
      height: 100,
      toJSON: () => ({}),
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  test('does not report a color when the menu opens', () => {
    const onChange = vi.fn();
    customRender(
      <ColorPicker
        color="#1c64f2"
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByText('#1c64f2'));

    expect(getArea()).not.toBeNull();
    expect(onChange).not.toHaveBeenCalled();
  });

  test('reports picked colors to the latest onChange', () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = customRender(
      <ColorPicker
        color="#1c64f2"
        onChange={first}
      />,
    );
    fireEvent.click(screen.getByText('#1c64f2'));

    rerender(
      <TestProvider>
        <ColorPicker
          color="#1c64f2"
          onChange={second}
        />
      </TestProvider>,
    );

    // Top right corner of the area: full saturation and brightness
    fireEvent.mouseDown(getArea(), { clientX: 100, clientY: 0 });
    fireEvent.mouseUp(document, { clientX: 100, clientY: 0 });

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
    expect(second.mock.calls[0][0]).toMatch(/^#[\dA-F]{6}$/);
  });

  test('stops dragging when closed in the middle of a drag', () => {
    const onChange = vi.fn();
    customRender(
      <ColorPicker
        color="#1c64f2"
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByText('#1c64f2'));

    fireEvent.mouseDown(getArea(), { clientX: 10, clientY: 10 });
    expect(onChange).toHaveBeenCalledTimes(1);

    // Clicking outside closes the menu
    fireEvent.click(document.body);
    fireEvent.mouseUp(document, { clientX: 50, clientY: 50 });

    expect(onChange).toHaveBeenCalledTimes(1);
  });

  test('the classes are those of the SCSS modules', () => {
    expect(Object.entries(classes)).toEqual(
      Object.keys(classes).map((name) => [
        name,
        name === 'root' ? 'bh-color-picker' : `bh-color-picker__${name}`,
      ]),
    );
    expect(Object.entries(menuClasses)).toEqual(
      Object.keys(menuClasses).map((name) => [
        name,
        name === 'root'
          ? 'bh-color-picker-menu'
          : `bh-color-picker-menu__${name}`,
      ]),
    );
  });

  test('renders the label, the hex and the preview with their classes', () => {
    const { container } = customRender(
      <ColorPicker
        label="Accent"
        color="#ff0000"
      />,
    );
    const root = container.firstElementChild!;
    const [label, bottom] = Array.from(root.children);
    const [hex, preview] = Array.from(bottom.children) as HTMLElement[];

    expect(root.getAttribute('class')).toBe('bh-color-picker');
    expect(label).toHaveClass('bh-typography', 'bh-typography__body-l-medium');
    expect(label.textContent).toBe('Accent');
    expect(bottom.tagName).toBe('BUTTON');
    expect(bottom.getAttribute('type')).toBe('button');
    expect(bottom.getAttribute('class')).toBe('bh-color-picker__bottom');
    expect(hex).toHaveClass(
      'bh-typography',
      'bh-typography__body-l-medium',
      'bh-color-picker__hex',
    );
    expect(hex.textContent).toBe('#ff0000');
    expect(preview.getAttribute('class')).toBe('bh-color-picker__preview');
    expect(preview.style.backgroundColor).toBe('rgb(255, 0, 0)');
  });

  test('without a label or a preview', () => {
    const { container } = customRender(<ColorPicker preview={false} />);
    const root = container.firstElementChild!;

    expect(root.children).toHaveLength(1);
    expect(root.firstElementChild!.children).toHaveLength(1);
  });

  test('the open menu: the active button and the menu parts', () => {
    const { container } = customRender(<ColorPicker color="#1c64f2" />);
    const bottom = container.querySelector('button')!;

    fireEvent.click(bottom);

    expect(bottom.getAttribute('class')).toBe(
      'bh-color-picker__bottom bh-color-picker__bottom-active',
    );
    const menu = document.body.querySelector('.bh-color-picker-menu')!;
    // In a portal of its own, out of the picker.
    expect(menu.parentElement).toBe(document.body);
    const [header, area, hue] = Array.from(menu.children);
    expect(header.getAttribute('class')).toBe('bh-color-picker-menu__header');
    const [left, close] = Array.from(header.children);
    expect(left.getAttribute('class')).toBe(
      'bh-color-picker-menu__header-left',
    );
    const [field, preview] = Array.from(left.children);
    expect(field).toHaveClass(
      'bh-text-field',
      'bh-color-picker-menu__hex-code-input',
    );
    expect(field.querySelector('label')).toHaveClass(
      'bh-text-field__block-secondary',
    );
    expect(field.querySelector('input')!.value).toBe('#1C64F2');
    expect(preview.getAttribute('class')).toBe('bh-color-picker-menu__preview');
    expect(close).toHaveClass('bh-button', 'bh-button__text');
    expect(close.querySelector('svg')).not.toBeNull();
    expect(area.getAttribute('class')).toBe('bh-color-picker-menu__area');
    expect(hue.getAttribute('class')).toBe('bh-color-picker-menu__hue-slider');
    [area, hue].forEach((part) => {
      const selector = part.firstElementChild as HTMLElement;
      expect(selector.getAttribute('class')).toBe(
        'bh-color-picker-menu__selector',
      );
      expect(selector.style.getPropertyValue('--selector-x')).not.toBe('');
      expect(selector.querySelector('svg')).not.toBeNull();
    });

    fireEvent.click(close);
    expect(document.body.querySelector('.bh-color-picker-menu')).toBeNull();
    expect(bottom.getAttribute('class')).toBe('bh-color-picker__bottom');
  });

  test('the hex input text is dark on a bright surface only', () => {
    expect(standardDark.tokens.surfaceFieldText).toBe(
      standardDark.colors.base.white,
    );
    expect(standardLight.tokens.surfaceFieldText).toBe(
      standardLight.default.colors.base.black,
    );
  });

  test('renders no styled-components CSS of its own', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(
          // Without the root ThemeProvider, whose global style is
          // styled-components CSS of its own.
          <StyledThemeProvider theme={standardDark}>
            <ColorPicker
              label="Accent"
              color="#ff0000"
            />
          </StyledThemeProvider>,
        ),
      );

      expect(html).toContain('bh-color-picker__hex');
      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
