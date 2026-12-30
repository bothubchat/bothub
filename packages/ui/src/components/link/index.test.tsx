import React from 'react';
import { describe, test, expect, afterEach } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { Link, LinkAlign } from '.';
import classes from './styles.module.scss';

afterEach(() => {
  cleanup();
});

describe('link', () => {
  test('the classes are those of the SCSS module', () => {
    expect(classes).toEqual({
      root: 'bh-link',
      left: 'bh-link__left',
      center: 'bh-link__center',
      right: 'bh-link__right',
      'full-width': 'bh-link__full-width',
    });
  });

  test('renders an anchor aligned left by default', () => {
    const { container } = render(<Link href="/path">text</Link>);
    const element = container.firstElementChild!;

    expect(element.tagName).toBe('A');
    expect(element).toHaveAttribute('href', '/path');
    expect(element.className).toBe('bh-link bh-link__left');
  });

  test('align and fullWidth are classes', () => {
    (['left', 'center', 'right'] as LinkAlign[]).forEach((align) => {
      const { container } = render(
        <Link
          href="/path"
          align={align}
        />,
      );

      expect(container.firstElementChild!.className).toBe(
        `bh-link bh-link__${align}`,
      );
      cleanup();
    });

    const { container } = render(
      <Link
        href="/path"
        align="center"
        fullWidth
      />,
    );

    expect(container.firstElementChild!.className).toBe(
      'bh-link bh-link__center bh-link__full-width',
    );
  });

  test('passes className, style, ref and DOM props through', () => {
    const ref = React.createRef<HTMLAnchorElement>();
    const { container } = render(
      <Link
        ref={ref}
        href="/path"
        className="custom"
        style={{ fontSize: 12 }}
        id="id"
        target="_blank"
        data-test="value"
      />,
    );
    const element = container.firstElementChild as HTMLElement;

    expect(ref.current).toBe(element);
    expect(element.className).toBe('bh-link bh-link__left custom');
    expect(element.style.fontSize).toBe('12px');
    expect(element).toHaveAttribute('id', 'id');
    expect(element).toHaveAttribute('target', '_blank');
    expect(element).toHaveAttribute('data-test', 'value');
    expect(element).not.toHaveAttribute('align');
  });

  test('`as` renders another element or a router link with the classes', () => {
    const RouterLink = React.forwardRef<
      HTMLAnchorElement,
      { to: string; className?: string; children?: React.ReactNode }
    >(({ to, children, ...props }, ref) => (
      <a
        ref={ref}
        href={`/app${to}`}
        data-router=""
        {...props}
      >
        {children}
      </a>
    ));
    const ref = React.createRef<HTMLAnchorElement>();
    const props = { as: RouterLink, to: '/chat', ref };
    const { container } = render(
      <Link
        {...(props as React.ComponentProps<typeof Link>)}
        fullWidth
      />,
    );
    const element = container.firstElementChild!;

    expect(element).toHaveAttribute('data-router');
    expect(element).toHaveAttribute('href', '/app/chat');
    expect(element).toHaveClass('bh-link', 'bh-link__full-width');
    expect(ref.current).toBe(element);
  });

  test('`as` changes the element', () => {
    const { container } = render(
      <Link
        {...{ as: 'button', type: 'button' }}
        align="right"
      >
        button
      </Link>,
    );
    const button = container.firstElementChild!;

    expect(button.tagName).toBe('BUTTON');
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveClass('bh-link', 'bh-link__right');
    expect(button).not.toHaveAttribute('as');
  });
});
