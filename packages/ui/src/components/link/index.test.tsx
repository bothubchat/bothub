import React from 'react';
import { describe, test, expect, afterEach } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet, styled } from 'styled-components';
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

  test('a styled() wrapper adds its class, `forwardedAs` picks the element', () => {
    const Wrapped = styled(Link)`
      color: red;
    `;
    const { container } = render(
      <>
        <Wrapped align="right">text</Wrapped>
        <Wrapped
          forwardedAs="button"
          type="button"
        >
          button
        </Wrapped>
      </>,
    );
    const [link, button] = Array.from(container.children);

    expect(link.tagName).toBe('A');
    expect(link).toHaveClass('bh-link', 'bh-link__right');
    expect(link.classList.length).toBeGreaterThan(2);
    expect(button.tagName).toBe('BUTTON');
    expect(button).toHaveClass('bh-link');
    expect(button).not.toHaveAttribute('as');
    expect(button).not.toHaveAttribute('forwardedAs');
  });

  test('`theme` and `forwardedAs` given to Link itself do not reach the DOM', () => {
    const props = { theme: { mode: 'dark' }, forwardedAs: 'button' };
    const { container } = render(
      <Link {...(props as React.ComponentProps<typeof Link>)} />,
    );
    const element = container.firstElementChild!;

    expect(element.tagName).toBe('A');
    expect(element).not.toHaveAttribute('theme');
    expect(element).not.toHaveAttribute('forwardedas');
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(
          <Link
            href="/path"
            align="center"
            fullWidth
          >
            text
          </Link>,
        ),
      );

      expect(html).toContain('bh-link__center');
      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
