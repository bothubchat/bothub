import { describe, expect, test } from 'vitest';
import { getScaleDeclarations, scaleValue } from './static';

const scale = 'var(--bothub-scale, 1)';

describe('scaleValue', () => {
  test.each([
    ['gap', '6px', `calc(${scale} * 6px)`],
    ['padding', '0px 12px', `0px calc(${scale} * 12px)`],
    ['margin', '-4px 1.5px', `calc(${scale} * -4px) calc(${scale} * 1.5px)`],
    ['border', '1px solid red', '1px solid red'],
    ['width', 'var(--width, 40px)', `var(--width, calc(${scale} * 40px))`],
    ['--height', '22px', `calc(${scale} * 22px)`],
    ['height', '100vh', 'calc(var(--bothub-vh, 1vh) * 100)'],
    [
      'min-height',
      'calc(100vh - 89px)',
      `calc(calc(var(--bothub-vh, 1vh) * 100) - calc(${scale} * 89px))`,
    ],
    ['height', '100dvh', '100dvh'],
    ['background', '12px', '12px'],
    ['background-image', 'linear-gradient(red 10px)', undefined],
  ])('%s: %s', (property, value, expected = value) => {
    expect(scaleValue(property, value)).toBe(expected);
    expect(scaleValue(property, value, 'main')).toBe(expected);
    expect(scaleValue(property, value, 'dashboard')).toBe(expected);
  });

  test('the smallest font size and line height come from the page', () => {
    expect(scaleValue('font-size', '14px')).toBe(
      `max(calc(${scale} * 14px), var(--bothub-ui-font-size-min, 0px))`,
    );
    expect(scaleValue('line-height', '18px')).toBe(
      `max(calc(${scale} * 18px), var(--bothub-ui-line-height-min, 0px))`,
    );
    expect(getScaleDeclarations('main')).toEqual({
      '--bothub-ui-font-size-min': '12px',
      '--bothub-ui-line-height-min': '16px',
    });
    expect(getScaleDeclarations('dashboard')).toEqual({});
  });

  test('or are known for a variant', () => {
    expect(scaleValue('font-size', '14px', 'main')).toBe(
      `max(calc(${scale} * 14px), 12px)`,
    );
    expect(scaleValue('line-height', '18px', 'main')).toBe(
      `max(calc(${scale} * 18px), 16px)`,
    );
    expect(scaleValue('font-size', '14px', 'dashboard')).toBe(
      `calc(${scale} * 14px)`,
    );
  });
});
