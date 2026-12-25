import React from 'react';
import path from 'path';
import postcss from 'postcss';
import { describe, test, expect, afterEach } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet, styled } from 'styled-components';
import { scaleValue } from '@/ui/styles/scale/static';
// eslint-disable-next-line import/no-relative-packages
import { compileScss } from '../../../build/scss';
import { Container } from '.';
import classes from './styles.module.scss';

afterEach(() => {
  cleanup();
});

describe('container', () => {
  test('the classes are those of the SCSS module', () => {
    expect(classes).toEqual({ root: 'bh-container' });
  });

  test('a div with the container class, none when disabled', () => {
    const { container } = render(
      <>
        <Container>content</Container>
        <Container disabled>disabled</Container>
      </>,
    );
    const [enabled, disabled] = Array.from(container.children);

    expect(enabled.tagName).toBe('DIV');
    expect(enabled.className).toBe('bh-container');
    expect(disabled.tagName).toBe('DIV');
    expect(disabled).not.toHaveAttribute('class');
    expect(disabled).toHaveTextContent('disabled');
  });

  test('passes className, style, ref, `as` and DOM props through', () => {
    const ref = React.createRef<HTMLDivElement>();
    const { container } = render(
      <>
        <Container
          ref={ref}
          className="custom"
          style={{ maxWidth: 500 }}
          id="id"
          data-test="value"
        />
        <Container
          as="section"
          disabled
          className="custom"
        />
      </>,
    );
    const [element, section] = Array.from(container.children) as HTMLElement[];

    expect(ref.current).toBe(element);
    expect(element.className).toBe('bh-container custom');
    expect(element.style.maxWidth).toBe('500px');
    expect(element).toHaveAttribute('id', 'id');
    expect(element).toHaveAttribute('data-test', 'value');
    expect(section.tagName).toBe('SECTION');
    expect(section.className).toBe('custom');
  });

  test('a styled() wrapper adds its class, `forwardedAs` picks the element', () => {
    const Wrapped = styled(Container)`
      height: 100%;
    `;
    const { container } = render(<Wrapped forwardedAs="section" />);
    const element = container.firstElementChild!;

    expect(element.tagName).toBe('SECTION');
    expect(element).not.toHaveAttribute('as');
    expect(element).toHaveClass('bh-container');
    expect(element.classList.length).toBeGreaterThan(1);
  });

  test('the tablet padding applies below the tablet breakpoint', async () => {
    const srcPath = path.resolve(__dirname, '../..');
    const { css } = await compileScss(
      path.join(srcPath, 'components/container/styles.module.scss'),
      srcPath,
    );
    const paddings: [string, string][] = [];
    postcss.parse(css).walkDecls('padding', (declaration) => {
      const parent = declaration.parent?.parent as postcss.AtRule;
      paddings.push([
        parent.type === 'atrule' ? parent.params : '',
        declaration.value,
      ]);
    });

    expect(paddings).toEqual([
      ['', scaleValue('padding', '0px 40px')],
      ['(max-width: 1060px)', scaleValue('padding', '0px 30px')],
      ['(max-width: 550px)', scaleValue('padding', '0px 16px')],
    ]);
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      renderToString(sheet.collectStyles(<Container>text</Container>));

      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
