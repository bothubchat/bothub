import { describe, test, expect, afterEach, beforeEach, vi } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet } from 'styled-components';
import { customRender } from '@/ui/tests';
import { ScrollableTabs } from './index';
import classes from './styles.module.scss';

const tabs = [
  { id: 'one', label: 'One', href: '#one' },
  { id: 'two', label: 'Two', href: '#two' },
];

describe('ScrollableTabs', () => {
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

  test('renders buttons that do not submit forms', () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    customRender(
      <form onSubmit={onSubmit}>
        <ScrollableTabs
          tabs={tabs}
          component="button"
          defaultTabId="one"
          fullWidth
        />
      </form>,
    );
    const one = screen.getByText('One').closest('button')!;

    expect(one.getAttribute('type')).toBe('button');
    expect(one.getAttribute('aria-pressed')).toBe('true');

    fireEvent.click(screen.getByText('Two'));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('marks the selected link as current', () => {
    customRender(
      <ScrollableTabs
        tabs={tabs}
        defaultTabId="two"
        fullWidth
      />,
    );

    expect(
      screen.getByText('Two').closest('a')!.getAttribute('aria-current'),
    ).toBe('page');
    expect(
      screen.getByText('One').closest('a')!.getAttribute('aria-current'),
    ).toBeNull();
  });

  test('the classes are those of the SCSS module', () => {
    expect(Object.entries(classes)).toEqual(
      Object.keys(classes).map((name) => [name, `bh-scrollable-tabs__${name}`]),
    );
  });

  test('variant, selection and fullWidth are classes', () => {
    const { container } = customRender(
      <>
        <ScrollableTabs
          tabs={tabs}
          defaultTabId="one"
          fullWidth
        />
        <ScrollableTabs
          tabs={tabs}
          variant="secondary"
          component="button"
          defaultTabId="two"
          fullWidth
        />
      </>,
    );
    const [primaryList, secondaryList] = Array.from(container.children);
    const [one, two] = Array.from(primaryList.children);
    const [three, four] = Array.from(secondaryList.children);

    expect(primaryList.className).toBe('bh-scrollable-tabs__list');
    expect(one.tagName).toBe('A');
    expect(one.getAttribute('href')).toBe('#one');
    expect(one.className).toBe(
      'bh-scrollable-tabs__tab bh-scrollable-tabs__tab-full-width bh-scrollable-tabs__primary bh-scrollable-tabs__primary-selected',
    );
    expect(two.className).toBe(
      'bh-scrollable-tabs__tab bh-scrollable-tabs__tab-full-width bh-scrollable-tabs__primary bh-scrollable-tabs__primary-idle',
    );
    expect(one.lastElementChild).toHaveClass('bh-typography__body-l-regular');
    expect(three.tagName).toBe('BUTTON');
    expect(three).not.toHaveAttribute('href');
    expect(three.className).toBe(
      'bh-scrollable-tabs__tab bh-scrollable-tabs__tab-full-width bh-scrollable-tabs__secondary bh-scrollable-tabs__secondary-idle',
    );
    expect(four.className).toBe(
      'bh-scrollable-tabs__tab bh-scrollable-tabs__tab-full-width bh-scrollable-tabs__secondary bh-scrollable-tabs__secondary-selected',
    );
    expect(three.lastElementChild).toHaveClass('bh-typography__button-sm');
    expect(three.getAttribute('data-test')).toBe('One');

    fireEvent.click(three);
    expect(three).toHaveClass('bh-scrollable-tabs__secondary-selected');
    expect(four).toHaveClass('bh-scrollable-tabs__secondary-idle');
  });

  test('in the slider: no fullWidth class', () => {
    customRender(
      <ScrollableTabs
        tabs={tabs}
        defaultTabId="one"
      />,
    );
    const one = screen.getByText('One').closest('a')!;

    expect(one.className).toBe(
      'bh-scrollable-tabs__tab bh-scrollable-tabs__primary bh-scrollable-tabs__primary-selected',
    );
  });

  test('styled-components renders no CSS for the tabs of a fullWidth list', () => {
    const sheet = new ServerStyleSheet();
    try {
      renderToString(
        sheet.collectStyles(
          <ScrollableTabs
            tabs={tabs}
            defaultTabId="one"
            fullWidth
          />,
        ),
      );

      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
