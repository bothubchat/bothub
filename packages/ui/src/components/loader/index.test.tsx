import { describe, test, expect, afterEach } from 'vitest';
import { cleanup, render } from '@testing-library/react';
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
});

describe('three dots loader', () => {
  test('the classes are those of the SCSS module', () => {
    expect(threeDotsClasses).toEqual({
      blink: 'bh-loader-three-dots-loader__blink',
      'blink-white': 'bh-loader-three-dots-loader__blink-white',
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
});
