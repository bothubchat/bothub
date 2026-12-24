import React from 'react';
import { describe, test, expect, afterEach } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet, styled } from 'styled-components';
import { Background, BackgroundVariant } from '.';
import { backgroundProperties } from './properties';
import classes from './styles.module.scss';

afterEach(() => {
  cleanup();
});

const renderBackground = (element: React.ReactElement) => {
  const { container } = render(element);

  return container.firstElementChild as HTMLElement;
};

describe('background', () => {
  test('the classes are those of the SCSS module', () => {
    expect(classes).toEqual({
      root: 'bh-background',
      grid: 'bh-background__grid',
      repeat: 'bh-background__repeat',
      'blue-purple-center': 'bh-background__blue-purple-center',
      'blue-purple-bottom-left': 'bh-background__blue-purple-bottom-left',
    });
  });

  test('grid: the image through a custom property, repeated', () => {
    const element = renderBackground(<Background />);

    expect(element.className).toBe(
      'bh-background bh-background__grid bh-background__repeat',
    );
    expect(element.style.getPropertyValue(backgroundProperties.grid)).toMatch(
      /^url\(".+"\)$/,
    );
    expect(element.childElementCount).toBe(0);
  });

  test('disableRepeat drops the repeat class', () => {
    const element = renderBackground(<Background disableRepeat />);

    expect(element.className).toBe('bh-background bh-background__grid');
  });

  test('the blue-purple variants render their image', () => {
    (
      [
        ['blue-purple', 'blue-purple-center', '773', '576'],
        ['blue-purple-bottom-left', 'blue-purple-bottom-left', '663', '300'],
      ] as [BackgroundVariant, keyof typeof classes, string, string][]
    ).forEach(([variant, imageClass, width, height]) => {
      const element = renderBackground(<Background variant={variant} />);
      const image = element.firstElementChild!;

      expect(element.className).toBe('bh-background');
      expect(element).not.toHaveAttribute('style');
      expect(image.tagName).toBe('IMG');
      expect(image.className).toBe(classes[imageClass]);
      expect(image).toHaveAttribute('src');
      expect(image).toHaveAttribute('width', width);
      expect(image).toHaveAttribute('height', height);
      cleanup();
    });
  });

  test('passes className, style, ref and DOM props through; not children', () => {
    const ref = React.createRef<HTMLDivElement>();
    const element = renderBackground(
      <Background
        ref={ref}
        className="custom"
        style={{ top: 40 }}
        id="id"
      >
        <span>child</span>
      </Background>,
    );

    expect(ref.current).toBe(element);
    expect(element).toHaveClass('bh-background__grid', 'custom');
    expect(element.className.endsWith(' custom')).toBe(true);
    expect(element.style.top).toBe('40px');
    expect(element.style.getPropertyValue(backgroundProperties.grid)).not.toBe(
      '',
    );
    expect(element).toHaveAttribute('id', 'id');
    // The variant's image replaces children, as it always did.
    expect(element.childElementCount).toBe(0);
  });

  test('a styled() wrapper adds its class, `forwardedAs` picks the element', () => {
    const Wrapped = styled(Background)`
      opacity: 0.8;
    `;
    const element = renderBackground(
      <Wrapped
        variant="blue-purple"
        forwardedAs="span"
      />,
    );

    expect(element.tagName).toBe('SPAN');
    expect(element).not.toHaveAttribute('as');
    expect(element).toHaveClass('bh-background');
    expect(element.classList.length).toBeGreaterThan(1);
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      renderToString(
        sheet.collectStyles(
          <>
            <Background />
            <Background variant="blue-purple" />
          </>,
        ),
      );

      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
