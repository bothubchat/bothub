import { describe, test, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet } from 'styled-components';
import { customRender } from '@/ui/tests';
import { Paginator } from './index';
import classes from './styles.module.scss';

describe('Paginator', () => {
  afterEach(() => {
    cleanup();
  });

  test('marks the current page and labels the controls', () => {
    const onChange = vi.fn();
    customRender(
      <Paginator
        current={3}
        lastPage={10}
        onChange={onChange}
        aria-label="Pages"
        prevPageAriaLabel="Previous page"
        nextPageAriaLabel="Next page"
      />,
    );

    expect(screen.getByRole('navigation', { name: 'Pages' })).not.toBeNull();
    expect(screen.getByText('3').getAttribute('aria-current')).toBe('page');
    expect(screen.getByText('4').getAttribute('aria-current')).toBeNull();

    fireEvent.click(screen.getByLabelText('Next page'));
    expect(onChange).toHaveBeenLastCalledWith(4);

    fireEvent.click(screen.getByLabelText('Previous page'));
    expect(onChange).toHaveBeenLastCalledWith(2);
  });

  test('hides the ellipsis from assistive technology', () => {
    customRender(
      <Paginator
        current={1}
        lastPage={10}
        onChange={() => {}}
      />,
    );

    const ellipsis = screen.getByText('...');
    expect(ellipsis.getAttribute('aria-hidden')).toBe('true');
    expect(ellipsis.getAttribute('tabindex')).toBe('-1');
  });

  test('the classes are those of the SCSS module', () => {
    expect(classes).toEqual({
      root: 'bh-pagination',
      item: 'bh-pagination__item',
      'item-active': 'bh-pagination__item-active',
      control: 'bh-pagination__control',
      disabled: 'bh-pagination__disabled',
      arrow: 'bh-pagination__arrow',
      'arrow-next': 'bh-pagination__arrow-next',
      caret: 'bh-pagination__caret',
      'caret-next': 'bh-pagination__caret-next',
    });
  });

  test('pages and controls are buttons with the classes of their state', () => {
    const { container } = customRender(
      <Paginator
        current={1}
        lastPage={10}
        onChange={() => {}}
        prevPageAriaLabel="Previous page"
        nextPageAriaLabel="Next page"
      />,
    );

    expect(container.firstElementChild!.getAttribute('class')).toBe(
      'bh-pagination',
    );
    container.querySelectorAll('button').forEach((button) => {
      expect(button).toHaveAttribute('type', 'button');
    });
    expect(screen.getByText('1').getAttribute('class')).toBe(
      'bh-pagination__item bh-pagination__item-active bh-pagination__disabled',
    );
    expect(screen.getByText('2').getAttribute('class')).toBe(
      'bh-pagination__item',
    );
    expect(screen.getByText('...').getAttribute('class')).toBe(
      'bh-pagination__item bh-pagination__disabled',
    );
    expect(screen.getByLabelText('Previous page').getAttribute('class')).toBe(
      'bh-pagination__control',
    );
    expect(
      screen.getByLabelText('Previous page').querySelector('svg'),
    ).toHaveClass('bh-icon', 'bh-pagination__arrow');
    expect(screen.getByLabelText('Next page').querySelector('svg')).toHaveClass(
      'bh-pagination__arrow',
      'bh-pagination__arrow-next',
    );
  });

  test('the controls of a single page are disabled', () => {
    customRender(
      <Paginator
        current={1}
        lastPage={1}
        onChange={() => {}}
        prevPageAriaLabel="Previous page"
        nextPageAriaLabel="Next page"
      />,
    );

    ['Previous page', 'Next page'].forEach((label) => {
      const control = screen.getByLabelText(label);
      expect(control.getAttribute('class')).toBe(
        'bh-pagination__control bh-pagination__disabled',
      );
      expect(control).toHaveAttribute('aria-disabled', 'true');
    });
  });

  test('caret arrows', () => {
    customRender(
      <Paginator
        current={2}
        lastPage={3}
        arrowStyles="caret"
        onChange={() => {}}
        prevPageAriaLabel="Previous page"
        nextPageAriaLabel="Next page"
      />,
    );

    expect(
      screen.getByLabelText('Previous page').querySelector('svg')!.classList,
    ).toContain('bh-pagination__caret');
    expect(
      screen.getByLabelText('Previous page').querySelector('svg'),
    ).not.toHaveClass('bh-pagination__caret-next');
    expect(screen.getByLabelText('Next page').querySelector('svg')).toHaveClass(
      'bh-pagination__caret',
      'bh-pagination__caret-next',
    );
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(
          <Paginator
            current={2}
            lastPage={10}
            onChange={() => {}}
          />,
        ),
      );

      expect(html).toContain('bh-pagination__item');
      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
