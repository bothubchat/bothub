import React from 'react';
import { describe, test, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet, styled } from 'styled-components';
import { customRender, TestProvider } from '@/ui/tests';
import { Backdrop } from './index';
import classes from './styles.module.scss';

const renderBackdrops = (first: boolean, second: boolean) => (
  <TestProvider>
    <Backdrop open={first} />
    <Backdrop open={second} />
  </TestProvider>
);

describe('Backdrop', () => {
  afterEach(() => {
    cleanup();
    document.body.style.removeProperty('overflow');
  });

  test('keeps the page locked until the last backdrop closes', () => {
    const { rerender } = customRender(<Backdrop open={false} />);

    rerender(renderBackdrops(true, true));
    expect(document.body.style.overflow).toBe('hidden');

    rerender(renderBackdrops(true, false));
    expect(document.body.style.overflow).toBe('hidden');

    rerender(renderBackdrops(false, false));
    expect(document.body.style.overflow).toBe('');
  });

  test('keeps the page locked while any backdrop is open, whichever closes first', () => {
    const { rerender } = customRender(<Backdrop open={false} />);

    rerender(renderBackdrops(true, false));
    rerender(renderBackdrops(true, true));
    rerender(renderBackdrops(false, true));
    expect(document.body.style.overflow).toBe('hidden');

    rerender(renderBackdrops(true, true));
    rerender(renderBackdrops(true, false));
    expect(document.body.style.overflow).toBe('hidden');

    rerender(renderBackdrops(false, false));
    expect(document.body.style.overflow).toBe('');
  });

  test('restores the previous overflow on unmount', () => {
    document.body.style.overflow = 'scroll';
    const { unmount } = customRender(<Backdrop open />);
    expect(document.body.style.overflow).toBe('hidden');

    unmount();
    expect(document.body.style.overflow).toBe('scroll');
  });

  test('the classes are those of the SCSS module', () => {
    expect(classes).toEqual({ root: 'bh-backdrop' });
  });

  test('renders a div with the class while open, nothing while closed', () => {
    const { container, rerender } = render(<Backdrop open={false} />);
    expect(container.childElementCount).toBe(0);

    rerender(<Backdrop open />);
    const element = container.firstElementChild as HTMLElement;
    expect(element.tagName).toBe('DIV');
    expect(element.className).toBe('bh-backdrop');
  });

  test('passes className, style and DOM props through', () => {
    const { container } = render(
      <Backdrop
        open
        className="custom"
        style={{ alignItems: 'flex-start' }}
        id="id"
        data-test="value"
      >
        child
      </Backdrop>,
    );
    const element = container.firstElementChild as HTMLElement;

    expect(element.className).toBe('bh-backdrop custom');
    expect(element.style.alignItems).toBe('flex-start');
    // The opacity of the open animation stays.
    expect(element.style.opacity).not.toBe('');
    expect(element).toHaveAttribute('id', 'id');
    expect(element).toHaveAttribute('data-test', 'value');
    expect(element.textContent).toBe('child');
  });

  test('onClick is called for a click on the backdrop, not on its children', () => {
    const onClick = vi.fn();
    const { container, getByText } = render(
      <Backdrop
        open
        onClick={onClick}
      >
        <span>child</span>
      </Backdrop>,
    );

    fireEvent.click(getByText('child'));
    expect(onClick).not.toHaveBeenCalled();

    fireEvent.click(container.firstElementChild!);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test('a styled() wrapper adds its class, `forwardedAs` picks the element', () => {
    const Wrapped = styled(Backdrop)`
      display: none;
    `;
    const { container } = render(
      <>
        <Wrapped open />
        <Wrapped
          open
          forwardedAs="section"
        />
      </>,
    );
    const [div, section] = Array.from(container.children);

    expect(div.tagName).toBe('DIV');
    expect(div).toHaveClass('bh-backdrop');
    expect(div.classList.length).toBeGreaterThan(1);
    expect(section.tagName).toBe('SECTION');
    expect(section).toHaveClass('bh-backdrop');
    expect(section).not.toHaveAttribute('forwardedAs');
  });

  test('`theme` and `forwardedAs` given to Backdrop itself do not reach the DOM', () => {
    const props = { theme: { mode: 'dark' }, forwardedAs: 'section' };
    const { container } = render(
      <Backdrop
        open
        {...(props as object)}
      />,
    );
    const element = container.firstElementChild!;

    expect(element.tagName).toBe('DIV');
    expect(element).not.toHaveAttribute('theme');
    expect(element).not.toHaveAttribute('forwardedas');
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(sheet.collectStyles(<Backdrop open />));

      expect(html).toContain('class="bh-backdrop"');
      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
