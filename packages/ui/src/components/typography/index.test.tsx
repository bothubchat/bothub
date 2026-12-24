import React from 'react';
import { describe, test, expect, afterEach } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet, styled } from 'styled-components';
import { Typography, typographyClassName } from '.';
import { getTypographyStyles } from './mixin';
import classes from './styles.module.scss';
import type { TypographyVariant } from './types';
import { typographyVariantStyles } from './variants';

afterEach(() => {
  cleanup();
});

describe('typography', () => {
  test('builds the styles of a variant once', () => {
    expect(getTypographyStyles('body-m-medium')).toBe(
      getTypographyStyles('body-m-medium'),
    );
    expect(getTypographyStyles('h1')).not.toBe(
      getTypographyStyles('body-m-medium'),
    );
  });

  test('renders a span with the default classes', () => {
    const { container } = render(<Typography>text</Typography>);
    const element = container.firstElementChild!;

    expect(element.tagName).toBe('SPAN');
    expect(element).toHaveClass(
      typographyClassName,
      classes['body-m-medium'],
      classes.left,
    );
    expect(element).not.toHaveClass(classes['full-width']);
  });

  test('every variant has a readable class', () => {
    Object.keys(typographyVariantStyles).forEach((variant) => {
      expect(classes[variant as TypographyVariant]).toBe(
        `bh-typography__${variant}`,
      );
      const { container } = render(
        <Typography variant={variant as TypographyVariant} />,
      );

      expect(container.firstElementChild).toHaveClass(
        classes[variant as TypographyVariant],
      );
      cleanup();
    });
  });

  test('align, fullWidth and component', () => {
    const { container } = render(
      <Typography
        variant="h3"
        align="center"
        fullWidth
        component="a"
        href="/path"
      >
        link
      </Typography>,
    );
    const element = container.firstElementChild!;

    expect(element.tagName).toBe('A');
    expect(element).toHaveAttribute('href', '/path');
    expect(element).toHaveClass(
      classes.h3,
      classes.center,
      classes['full-width'],
    );
  });

  test('a function component gets the classes and the props', () => {
    const Custom: React.FC<{ className?: string; title?: string }> = (
      props,
    ) => (
      <em
        data-testid="custom"
        {...props}
      />
    );
    const { getByTestId } = render(
      <Typography
        component={Custom}
        title="hint"
      />,
    );

    expect(getByTestId('custom')).toHaveClass(typographyClassName);
    expect(getByTestId('custom')).toHaveAttribute('title', 'hint');
  });

  test('passes className, style, ref and DOM props through', () => {
    const ref = React.createRef<HTMLSpanElement>();
    const { container } = render(
      <Typography
        ref={ref}
        className="custom"
        style={{ color: 'red' }}
        id="id"
        data-test="value"
      />,
    );
    const element = container.firstElementChild as HTMLElement;

    expect(ref.current).toBe(element);
    expect(element).toHaveClass('custom', typographyClassName);
    expect(element.style.color).toBe('red');
    expect(element).toHaveAttribute('id', 'id');
    expect(element).toHaveAttribute('data-test', 'value');
  });

  test('a styled() wrapper adds its class, `forwardedAs` does not reach the DOM', () => {
    const Wrapped = styled(Typography)`
      color: red;
    `;
    const { container } = render(
      <Wrapped
        variant="h2"
        forwardedAs="h1"
      />,
    );
    const element = container.firstElementChild!;

    expect(element.tagName).toBe('SPAN');
    expect(element).not.toHaveAttribute('as');
    expect(element).toHaveClass(classes.h2);
    // The root, align and variant classes, and the wrapper's own.
    expect(element.classList.length).toBeGreaterThan(3);
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(
          <Typography variant="h1">
            <Typography component="p">nested</Typography>
          </Typography>,
        ),
      );

      expect(html).toContain(classes.h1);
      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
