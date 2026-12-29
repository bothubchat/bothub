import React from 'react';
import { describe, test, expect, afterEach } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet, styled } from 'styled-components';
import { Main } from '.';
import classes from './styles.module.scss';

afterEach(() => {
  cleanup();
});

describe('main', () => {
  test('the classes are those of the SCSS module', () => {
    expect(classes).toEqual({ root: 'bh-main' });
  });

  test('passes className, style, ref, `as` and DOM props through', () => {
    const ref = React.createRef<HTMLElement>();
    const { container } = render(
      <>
        <Main
          ref={ref}
          id="main"
          className="custom"
          style={{ width: '50%' }}
        >
          content
        </Main>
        <Main as="div" />
      </>,
    );
    const [main, div] = Array.from(container.children) as HTMLElement[];

    expect(main.tagName).toBe('MAIN');
    expect(ref.current).toBe(main);
    expect(main.className).toBe('bh-main custom');
    expect(main.style.width).toBe('50%');
    expect(main).toHaveAttribute('id', 'main');
    expect(main).toHaveTextContent('content');
    expect(div.tagName).toBe('DIV');
    expect(div.className).toBe('bh-main');
  });

  test('a styled() wrapper adds its class and gets the ref', () => {
    const Wrapped = styled(Main)`
      overflow: hidden;
    `;
    const ref = React.createRef<HTMLDivElement>();
    const { container } = render(
      <Wrapped
        ref={ref}
        forwardedAs="div"
      />,
    );
    const element = container.firstElementChild!;

    expect(element.tagName).toBe('DIV');
    expect(element).not.toHaveAttribute('as');
    expect(ref.current).toBe(element);
    expect(element).toHaveClass('bh-main');
    expect(element.classList.length).toBeGreaterThan(1);
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      renderToString(sheet.collectStyles(<Main>text</Main>));

      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
