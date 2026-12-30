import React from 'react';
import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { part } from '.';

const renderPart = (element: React.ReactElement) =>
  render(element).container.firstElementChild as HTMLElement;

describe('part', () => {
  afterEach(() => {
    cleanup();
  });

  test('adds its class and props to an element, `className` to its own', () => {
    const ref = React.createRef<HTMLButtonElement>();
    const Close = part('button')({ type: 'button', className: 'close' });
    const button = renderPart(
      <Close
        ref={ref}
        className="custom"
        aria-label="Close"
        type="submit"
      />,
    );

    expect(button.outerHTML).toBe(
      '<button class="close custom" aria-label="Close" type="button"></button>',
    );
    expect(ref.current).toBe(button);
    expect(Close.displayName).toBe('close');
  });

  test('reads its own props, which stay out of the DOM', () => {
    const Item = part('li')<{ $open: boolean }>(({ $open, style }) => ({
      className: $open ? 'open' : undefined,
      style: { ...style, opacity: 1 },
    }));

    expect(
      renderPart(
        <Item
          $open
          style={{ color: 'red' }}
        />,
      ).outerHTML,
    ).toBe('<li style="color: red; opacity: 1;" class="open"></li>');
    expect(renderPart(<Item $open={false} />)).not.toHaveAttribute('class');
  });

  test('`as` changes the element and keeps the class', () => {
    const Link = part('a')({ className: 'link' });
    const RouterLink: React.FC<{ to: string; className?: string }> = ({
      to,
      className,
    }) => (
      <i
        className={className}
        data-to={to}
      />
    );

    expect(
      renderPart(
        <Link
          as={RouterLink}
          to="/"
        />,
      ).outerHTML,
    ).toBe('<i class="link" data-to="/"></i>');
    const Item = part('li')({ className: 'item' });
    // @ts-expect-error: `to` is a prop the element needs
    const item = <Item as={RouterLink} />;
    expect(renderPart(item).className).toBe('item');
    expect(Link.acceptsAs).toBe(true);
  });

  test('a part of a part keeps its class, `as` and `$` props', () => {
    const Item = part('li')<{ $open: boolean }>(({ $open }) => ({
      className: $open ? 'item open' : 'item',
    }));
    const Row = part(Item)({ className: 'row' });

    expect(renderPart(<Row $open />).outerHTML).toBe(
      '<li class="item open row"></li>',
    );
    expect(
      renderPart(
        <Row
          as="div"
          $open={false}
        />,
      ).outerHTML,
    ).toBe('<div class="item row"></div>');
  });
});
