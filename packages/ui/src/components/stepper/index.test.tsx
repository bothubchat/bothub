import { describe, test, expect, afterEach } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { Stepper } from '.';
import classes from './styles.module.scss';

afterEach(() => {
  cleanup();
});

const getParts = (container: HTMLElement) => {
  const root = container.firstElementChild!;
  const points = Array.from(root.children).filter((child) =>
    child.classList.contains('bh-stepper__point'),
  );
  const lines = Array.from(root.children).filter((child) =>
    child.classList.contains('bh-stepper__line'),
  );
  return { root, points, lines };
};

describe('stepper', () => {
  test('the classes are those of the SCSS module', () => {
    expect(classes).toEqual({
      root: 'bh-stepper',
      point: 'bh-stepper__point',
      'point-complete': 'bh-stepper__point-complete',
      'point-active': 'bh-stepper__point-active',
      'point-incomplete': 'bh-stepper__point-incomplete',
      value: 'bh-stepper__value',
      'value-incomplete': 'bh-stepper__value-incomplete',
      check: 'bh-stepper__check',
      'check-complete': 'bh-stepper__check-complete',
      'check-active': 'bh-stepper__check-active',
      'check-incomplete': 'bh-stepper__check-incomplete',
      'check-icon': 'bh-stepper__check-icon',
      line: 'bh-stepper__line',
      'line-complete': 'bh-stepper__line-complete',
      'line-active': 'bh-stepper__line-active',
      'line-incomplete': 'bh-stepper__line-incomplete',
    });
  });

  test('the status of every step is a class of its parts', () => {
    const { container } = render(
      <Stepper
        activeStep={1}
        stepLabels={[1, 2, 3]}
      />,
    );
    const { root, points, lines } = getParts(container);

    expect(root.className).toBe('bh-stepper');
    expect(root.children).toHaveLength(5);
    expect(points.map((point) => point.className)).toEqual([
      'bh-stepper__point bh-stepper__point-complete',
      'bh-stepper__point bh-stepper__point-active',
      'bh-stepper__point bh-stepper__point-incomplete',
    ]);
    expect(points.map((point) => point.children[1].className)).toEqual([
      'bh-stepper__check bh-stepper__check-complete',
      'bh-stepper__check bh-stepper__check-active',
      'bh-stepper__check bh-stepper__check-incomplete',
    ]);
    // A line after every step but the last, with the status of that step.
    expect(lines.map((line) => line.className)).toEqual([
      'bh-stepper__line bh-stepper__line-complete',
      'bh-stepper__line bh-stepper__line-active',
    ]);
  });

  test('a label is a Typography, gray while its step is incomplete', () => {
    const { getByText } = render(
      <Stepper
        activeStep={0}
        stepLabels={['A', 'B']}
      />,
    );

    expect(getByText('A')).toHaveClass(
      'bh-typography__body-l-semibold',
      'bh-stepper__value',
    );
    expect(getByText('A')).not.toHaveClass('bh-stepper__value-incomplete');
    expect(getByText('B')).toHaveClass(
      'bh-stepper__value',
      'bh-stepper__value-incomplete',
    );
  });

  test('the check mark is a 24px CheckSmallIcon with its class', () => {
    const { container } = render(
      <Stepper
        activeStep={2}
        stepLabels={[1, 2]}
      />,
    );
    const icons = container.querySelectorAll('svg');

    expect(icons).toHaveLength(2);
    icons.forEach((icon) => {
      expect(icon).toHaveClass('bh-stepper__check-icon');
      expect(icon).toHaveAttribute('width', '24');
      expect(icon.parentElement).toHaveClass('bh-stepper__check-complete');
    });
  });

  test('className goes after the class of the root', () => {
    const { container } = render(
      <Stepper
        className="custom"
        activeStep={0}
        stepLabels={[1]}
      />,
    );

    expect(container.firstElementChild!.className).toBe('bh-stepper custom');
  });
});
