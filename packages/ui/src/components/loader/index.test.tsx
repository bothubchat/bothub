import { describe, test, expect, afterEach } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet, styled } from 'styled-components';
import { customRender } from '@/ui/tests';
import { InfoBigIcon } from '@/ui/icons';
import { Loader, ThreeDotsLoader } from '.';
import classes from './styles.module.scss';
import threeDotsClasses from './three-dots-loader/styles.module.scss';

afterEach(() => {
  cleanup();
});

describe('loader', () => {
  test('the classes are those of the SCSS module', () => {
    expect(classes).toEqual({
      root: 'bh-loader',
      background: 'bh-loader__background',
      track: 'bh-loader__track',
      indicator: 'bh-loader__indicator',
    });
  });

  test('the colors of the spinner are classes, not theme attributes', () => {
    const { container } = render(<Loader />);
    const svg = container.firstElementChild!;

    expect(svg.tagName).toBe('svg');
    expect(svg).toHaveClass('bh-loader');
    expect(svg).toHaveAttribute('fill', 'none');
    expect(svg.querySelector('rect')).toHaveClass('bh-loader__background');
    expect(svg.querySelector('rect')).not.toHaveAttribute('fill');
    expect(svg.querySelector('circle')).toHaveClass('bh-loader__track');
    expect(svg.querySelector('circle')).not.toHaveAttribute('stroke');
    const indicator = svg.querySelector(':scope > path')!;
    expect(indicator).toHaveClass('bh-loader__indicator');
    expect(indicator).not.toHaveAttribute('stroke');
    expect(indicator.querySelector('animateTransform')).not.toBeNull();
  });

  test('merges className after its own class', () => {
    const { container } = render(<Loader className="custom" />);

    expect(container.firstElementChild!.getAttribute('class')).toBe(
      'bh-loader custom',
    );
  });

  test('a styled() wrapper and `as` of another styled component', () => {
    const Wrapped = styled(Loader)`
      width: 48px;
    `;
    // Like NotificationIcon with the `loading` variant.
    const Icon = styled(InfoBigIcon)``;
    const { container } = customRender(
      <>
        <Wrapped />
        <Icon as={Loader} />
      </>,
    );
    const [wrapped, icon] = Array.from(container.children);

    expect(wrapped).toHaveClass('bh-loader');
    expect(wrapped.classList.length).toBeGreaterThan(1);
    expect(icon).toHaveClass('bh-loader');
    expect(icon.querySelector('rect')).toHaveClass('bh-loader__background');
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(
          <>
            <Loader />
            <ThreeDotsLoader />
          </>,
        ),
      );

      expect(html).toContain('bh-loader__indicator');
      expect(html).toContain('bh-loader-three-dots-loader__dot');
      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});

describe('three dots loader', () => {
  test('the classes are those of the SCSS module', () => {
    expect(threeDotsClasses).toEqual({
      blink: 'bh-loader-three-dots-loader__blink',
      root: 'bh-loader-three-dots-loader',
      dot: 'bh-loader-three-dots-loader__dot',
    });
  });

  test('three dots in a root, className merged after its own class', () => {
    const { container } = render(<ThreeDotsLoader className="custom" />);
    const root = container.firstElementChild!;

    expect(root.getAttribute('class')).toBe(
      'bh-loader-three-dots-loader custom',
    );
    // `div` children: the animation delays select `& > div:nth-child(n)`.
    expect(Array.from(root.children).map((dot) => dot.tagName)).toEqual([
      'DIV',
      'DIV',
      'DIV',
    ]);
    Array.from(root.children).forEach((dot) => {
      expect(dot.getAttribute('class')).toBe(
        'bh-loader-three-dots-loader__dot',
      );
    });
  });

  test('a styled() wrapper adds its class', () => {
    const Wrapped = styled(ThreeDotsLoader)`
      width: 40px;
    `;
    const { container } = customRender(<Wrapped />);
    const root = container.firstElementChild!;

    expect(root).toHaveClass('bh-loader-three-dots-loader');
    expect(root.classList.length).toBeGreaterThan(1);
  });
});
