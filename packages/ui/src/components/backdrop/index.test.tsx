import React from 'react';
import { describe, test, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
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

  test('`as` changes the element', () => {
    const { container } = render(
      <Backdrop
        {...{ as: 'section' }}
        open
      />,
    );
    const element = container.firstElementChild!;

    expect(element.tagName).toBe('SECTION');
    expect(element).toHaveClass('bh-backdrop');
    expect(element).not.toHaveAttribute('as');
  });
});
