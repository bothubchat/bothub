import { describe, test, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent } from '@testing-library/react';
import { customRender, TestProvider } from '@/ui/tests';
import { ThemeSwitcher, ThemeSwitcherMode, ThemeSwitcherProps } from './index';
import classes from './styles.module.scss';

const getItem = (mode: string) =>
  document.querySelector(`[data-test="theme-${mode}"]`)!;

// Icon parts are drawn with currentColor, the color is set on the svg
const getIconFill = (mode: string) =>
  getItem(mode).querySelector('svg')!.style.color;

describe('ThemeSwitcher', () => {
  afterEach(() => {
    cleanup();
  });

  test('follows the mode prop', () => {
    const { rerender } = customRender(<ThemeSwitcher mode="dark" />);
    const activeFill = getIconFill('dark');

    expect(getIconFill('light')).not.toBe(activeFill);

    rerender(
      <TestProvider>
        <ThemeSwitcher mode="light" />
      </TestProvider>,
    );

    expect(getIconFill('light')).toBe(activeFill);
    expect(getIconFill('dark')).not.toBe(activeFill);
  });

  test('calls the latest handlers', () => {
    const first = vi.fn();
    const second = vi.fn();
    const props: ThemeSwitcherProps = { mode: 'dark' };

    const { rerender } = customRender(
      <ThemeSwitcher
        {...props}
        onChange={first}
      />,
    );
    rerender(
      <TestProvider>
        <ThemeSwitcher
          {...props}
          onChange={second}
        />
      </TestProvider>,
    );

    fireEvent.click(getItem('light'));

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith('light');
  });

  test('renders the classes of the SCSS module, a class per mode', () => {
    expect(Object.keys(classes)).toEqual([
      'root',
      'list',
      'item',
      'item-background',
      'item-background-light',
      'item-background-dark',
      'item-background-system',
      'item-content',
    ]);

    const modes: ThemeSwitcherMode[] = ['light', 'dark', 'system'];
    modes.forEach((mode) => {
      const { container } = customRender(<ThemeSwitcher mode={mode} />);
      const root = container.querySelector('.bh-theme-switcher')!;
      const [list] = root.children;
      const [background, ...items] = list.children;

      expect(root.className).toBe('bh-theme-switcher');
      expect(list.className).toBe('bh-theme-switcher__list');
      expect(background.className).toBe(
        `bh-theme-switcher__item-background bh-theme-switcher__item-background-${mode}`,
      );
      expect(items).toHaveLength(3);
      items.forEach((item) => {
        expect(item.tagName).toBe('BUTTON');
        expect(item.className).toBe('bh-theme-switcher__item');
        // As before: a button without a type.
        expect(item).not.toHaveAttribute('type');
        expect(item.firstElementChild!.className).toBe(
          'bh-theme-switcher__item-content',
        );
      });
      cleanup();
    });
  });

  test('the icons read their colors from CSS', () => {
    customRender(<ThemeSwitcher mode="dark" />);

    expect(getIconFill('dark')).toBe('var(--bothub-colors-base-white)');
    expect(getIconFill('light')).toBe('var(--bothub-colors-gray-scale-gray1)');
  });
});
