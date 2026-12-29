import { describe, test, expect, afterEach, beforeEach, vi } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet } from 'styled-components';
import { customRender } from '@/ui/tests';
import { MenuTabs } from './index';
import classes from './styles.module.scss';

const tabs = [
  { value: 'one', label: 'One' },
  { value: 'two', label: 'Two' },
];

describe('MenuTabs', () => {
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
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  test('renders without tabs', () => {
    expect(() => customRender(<MenuTabs tabs={[]} />)).not.toThrow();
  });

  test('selects tabs with the mouse and the keyboard', () => {
    const onChangeValue = vi.fn();
    customRender(
      <MenuTabs
        tabs={tabs}
        onChangeValue={onChangeValue}
      />,
    );
    const [one, two] = screen.getAllByRole('tab');

    expect(one.getAttribute('aria-selected')).toBe('true');

    fireEvent.click(two);
    expect(onChangeValue).toHaveBeenLastCalledWith('two');
    expect(two.getAttribute('aria-selected')).toBe('true');

    fireEvent.keyDown(one, { key: 'Enter' });
    expect(onChangeValue).toHaveBeenLastCalledWith('one');
    expect(one.getAttribute('aria-selected')).toBe('true');
  });

  test('the classes are those of the SCSS module', () => {
    expect(Object.entries(classes)).toEqual(
      Object.keys(classes).map((name) => [
        name,
        name === 'root' ? 'bh-menu-tabs' : `bh-menu-tabs__${name}`,
      ]),
    );
  });

  test('the parts and the selected item are classes', () => {
    const { container } = customRender(
      <MenuTabs
        tabs={tabs}
        defaultTab="two"
      />,
    );
    const root = container.firstElementChild!;
    const list = root.firstElementChild!;
    const wrapper = list.firstElementChild!;
    const scrolling = wrapper.firstElementChild!;
    const content = screen.getByRole('tablist');
    const [one, two] = screen.getAllByRole('tab');

    expect(root.className).toBe('bh-menu-tabs');
    // The color MenuTabs gives the shadows of its scrollbar.
    expect(
      getComputedStyle(root)
        .getPropertyValue('--bothub-menu-tabs-shadow-color')
        .trim(),
    ).toBe('var(--bothub-colors-base-black)');
    expect(list.className).toBe('bh-menu-tabs__list');
    expect(wrapper.className).toBe('bh-scrollbar__wrapper');
    expect(scrolling.className).toBe(
      'bh-scrollbar bh-scrollbar__enabled bh-scrollbar__secondary bh-scrollbar__size-6 bh-menu-tabs__scrollbar',
    );
    expect(scrolling.firstElementChild).toBe(content);
    expect(content.className).toBe('bh-menu-tabs__content');
    expect(one.className).toBe(
      'bh-menu-tabs__item bh-menu-tabs__item-inactive',
    );
    expect(two.className).toBe('bh-menu-tabs__item bh-menu-tabs__item-active');
    expect(one.firstElementChild).toHaveClass(
      'bh-typography__body-l-medium',
      'bh-menu-tabs__text',
    );
    expect(content.lastElementChild!.className).toBe('bh-menu-tabs__line');

    fireEvent.click(one);
    expect(one.className).toBe('bh-menu-tabs__item bh-menu-tabs__item-active');
    expect(two.className).toBe(
      'bh-menu-tabs__item bh-menu-tabs__item-inactive',
    );
  });

  test('the label class comes after the Typography CSS', () => {
    customRender(<MenuTabs tabs={tabs} />);

    expect(getComputedStyle(screen.getByText('One')).color).toBe(
      'var(--bothub-colors-gray-scale-gray6)',
    );
  });

  test('styled-components renders no CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      renderToString(sheet.collectStyles(<MenuTabs tabs={tabs} />));

      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
