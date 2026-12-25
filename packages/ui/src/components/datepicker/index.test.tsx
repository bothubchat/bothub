import { describe, test, expect, afterEach, vi } from 'vitest';
import { act, cleanup, fireEvent, screen } from '@testing-library/react';
import { useState } from 'react';
import { renderToString } from 'react-dom/server';
import {
  ServerStyleSheet,
  ThemeProvider as StyledThemeProvider,
} from 'styled-components';
import { customRender, TestProvider } from '@/ui/tests';
import { standardDark } from '@/ui/theme';
import { Datepicker, DatepickerCalendar, getCalendarDays } from './index';
import classes from './ui/calendar/styles.module.scss';

const waitForListeners = () =>
  act(async () => {
    await new Promise((resolve) => {
      setTimeout(resolve);
    });
  });

const SingleDatepicker = () => {
  const [value, setValue] = useState<Date | null>(null);

  return (
    <Datepicker
      range={false}
      value={value}
      onChange={setValue}
    >
      {(setRef, setOpen) => (
        <button
          ref={setRef}
          type="button"
          onClick={() => setOpen((prev) => !prev)}
        >
          Pick a date
        </button>
      )}
    </Datepicker>
  );
};

describe('Datepicker', () => {
  afterEach(() => {
    cleanup();
  });

  test('opens from the trigger without stopping the click', async () => {
    const documentClick = vi.fn();
    document.addEventListener('click', documentClick);

    customRender(<SingleDatepicker />);
    fireEvent.click(screen.getByText('Pick a date'));
    await waitForListeners();

    expect(screen.queryByText('Save')).not.toBeNull();
    // Other components can still see the click to close themselves
    expect(documentClick).toHaveBeenCalledTimes(1);
    document.removeEventListener('click', documentClick);

    fireEvent.click(document.body);
    expect(screen.queryByText('Save')).toBeNull();
  });

  test('keeps the shown month when the parent passes an equal value', () => {
    const onChange = vi.fn();
    const { rerender } = customRender(
      <DatepickerCalendar
        range
        value={[new Date(2026, 0, 10), null]}
        onChange={onChange}
        locale="en-US"
      />,
    );
    expect(screen.queryByText('January 2026')).not.toBeNull();

    fireEvent.click(screen.getAllByRole('button')[1]);
    expect(screen.queryByText('February 2026')).not.toBeNull();

    rerender(
      <TestProvider>
        <DatepickerCalendar
          range
          value={[new Date(2026, 0, 10), null]}
          onChange={onChange}
          locale="en-US"
        />
      </TestProvider>,
    );
    expect(screen.queryByText('February 2026')).not.toBeNull();
  });

  test('day buttons do not submit a surrounding form', () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    customRender(
      <form onSubmit={onSubmit}>
        <DatepickerCalendar
          range={false}
          value={new Date(2026, 0, 10)}
          onChange={() => {}}
          locale="en-US"
        />
      </form>,
    );

    fireEvent.click(screen.getAllByText('15')[0]);
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe('DatepickerCalendar classes', () => {
  afterEach(() => {
    cleanup();
  });

  const getDay = (container: HTMLElement, index: number) =>
    container.querySelectorAll('.bh-datepicker-ui-calendar__day')[index];

  test('the classes are those of the SCSS module', () => {
    expect(Object.entries(classes)).toEqual(
      Object.keys(classes).map((name) => [
        name,
        name === 'root'
          ? 'bh-datepicker-ui-calendar'
          : `bh-datepicker-ui-calendar__${name}`,
      ]),
    );
  });

  test('renders the header, the grid and the footer with their classes', () => {
    const { container } = customRender(
      <DatepickerCalendar
        range={false}
        value={new Date(2026, 0, 10)}
        onChange={() => {}}
        locale="en-US"
      />,
    );
    const root = container.firstElementChild!;
    const [header, grid, footer] = Array.from(root.children);

    expect(root.getAttribute('class')).toBe('bh-datepicker-ui-calendar');
    expect(header.getAttribute('class')).toBe(
      'bh-datepicker-ui-calendar__header',
    );
    const [prev, title, next] = Array.from(header.children);
    [prev, next].forEach((button) => {
      expect(button.tagName).toBe('BUTTON');
      expect(button.getAttribute('type')).toBe('button');
      expect(button.getAttribute('class')).toBe(
        'bh-datepicker-ui-calendar__change-month-button',
      );
    });
    expect(prev.querySelector('svg')).not.toHaveClass(
      'bh-datepicker-ui-calendar__next-arrow-icon',
    );
    expect(next.querySelector('svg')).toHaveClass(
      'bh-icon',
      'bh-datepicker-ui-calendar__next-arrow-icon',
    );
    expect(title).toHaveClass('bh-typography');
    expect(title.textContent).toBe('January 2026');

    expect(grid.getAttribute('class')).toBe('bh-datepicker-ui-calendar__grid');
    const cells = Array.from(grid.children);
    expect(cells).toHaveLength(7 + 42);
    expect(cells[0].getAttribute('class')).toBe(
      'bh-datepicker-ui-calendar__item',
    );
    expect(cells[0].firstElementChild).toHaveClass(
      'bh-typography',
      'bh-datepicker-ui-calendar__day-of-week',
    );

    // December 28, 2025 is the first day; January 10 is selected.
    const outOfMonth = cells[7];
    expect(outOfMonth.tagName).toBe('BUTTON');
    expect(outOfMonth.getAttribute('type')).toBe('button');
    expect(outOfMonth.getAttribute('class')).toBe(
      'bh-datepicker-ui-calendar__item bh-datepicker-ui-calendar__day bh-datepicker-ui-calendar__day-out-range',
    );
    expect(outOfMonth.firstElementChild).toHaveClass(
      'bh-typography',
      'bh-datepicker-ui-calendar__day-of-month',
    );
    expect(getDay(container, 13).getAttribute('class')).toBe(
      'bh-datepicker-ui-calendar__item bh-datepicker-ui-calendar__day bh-datepicker-ui-calendar__day-active',
    );
    expect(getDay(container, 14).getAttribute('class')).toBe(
      'bh-datepicker-ui-calendar__item bh-datepicker-ui-calendar__day',
    );

    expect(footer.getAttribute('class')).toBe(
      'bh-datepicker-ui-calendar__footer',
    );
    const [save, cancel] = Array.from(footer.children);
    expect(save).toHaveClass(
      'bh-button',
      'bh-button__primary',
      'bh-datepicker-ui-calendar__footer-button',
    );
    expect(cancel).toHaveClass(
      'bh-button',
      'bh-button__secondary',
      'bh-datepicker-ui-calendar__footer-button',
    );
  });

  test('a range: its start, its end, the days between and the next month', () => {
    const { container } = customRender(
      <DatepickerCalendar
        range
        value={[new Date(2026, 0, 28), new Date(2026, 1, 5)]}
        onChange={() => {}}
        locale="en-US"
      />,
    );
    const day = (index: number) =>
      getDay(container, index)
        .getAttribute('class')!
        .replace(/bh-datepicker-ui-calendar__/g, '');

    // December 28 is the first day of the grid.
    expect(day(31)).toBe('item day day-active day-start');
    expect(day(32)).toBe('item day day-between');
    expect(day(35)).toBe('item day day-out-range day-between');
    expect(day(39)).toBe('item day day-active day-out-range-active day-finish');
    expect(day(40)).toBe('item day day-out-range');
  });

  test('a range start alone has no start class until a later day is hovered', () => {
    const { container } = customRender(
      <DatepickerCalendar
        range
        value={[new Date(2026, 0, 10), null]}
        onChange={() => {}}
        locale="en-US"
      />,
    );
    const start = getDay(container, 13);

    expect(start).not.toHaveClass('bh-datepicker-ui-calendar__day-start');

    fireEvent.mouseEnter(getDay(container, 16));
    expect(start).toHaveClass('bh-datepicker-ui-calendar__day-start');
    expect(getDay(container, 15)).toHaveClass(
      'bh-datepicker-ui-calendar__day-between',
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
            <DatepickerCalendar
              range
              value={[new Date(2026, 0, 10), new Date(2026, 0, 20)]}
              onChange={() => {}}
              locale="en-US"
            />
          </StyledThemeProvider>,
        ),
      );

      expect(html).toContain('bh-datepicker-ui-calendar__day-between');
      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});

describe('getCalendarDays', () => {
  test('returns six weeks starting on the Sunday before the 1st', () => {
    const days = getCalendarDays(1, 2026); // February 2026 starts on Sunday

    expect(days).toHaveLength(42);
    expect(days[0].getDay()).toBe(0);
    expect(days[0].getDate()).toBe(1);
    expect(days[0].getMonth()).toBe(1);

    const march = getCalendarDays(2, 2026); // March 1, 2026 is a Sunday too
    expect(march[0].getMonth()).toBe(2);

    const april = getCalendarDays(3, 2026); // April 1, 2026 is a Wednesday
    expect(april[0].getDay()).toBe(0);
    expect(april[0].getDate()).toBe(29);
  });
});
