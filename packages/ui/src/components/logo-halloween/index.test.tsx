import React from 'react';
import { describe, test, expect, afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import { logoProperties } from '@/ui/components/logo/properties';
import { scaleValue } from '@/ui/styles/scale/static';
import { customRender } from '@/ui/tests';
import { LogoHalloween } from '.';
import classes from './styles.module.scss';

afterEach(() => {
  cleanup();
});

describe('logo-halloween', () => {
  test('the classes are those of the SCSS module', () => {
    expect(classes).toEqual({ root: 'bh-logo-halloween' });
  });

  test('the size is scaled', () => {
    [undefined, 40].forEach((value) => {
      const { container } = customRender(<LogoHalloween size={value} />);
      const svg = container.querySelector('svg')!;
      const size = value ?? 29;
      const width = size * 3.3448;
      const height = size;

      expect(svg).toHaveClass('bh-logo-halloween');
      expect(svg).toHaveAttribute('width', String(width));
      expect(svg).toHaveAttribute('height', String(height));
      expect(svg.style.getPropertyValue(logoProperties.width)).toBe(
        scaleValue('width', `${width}px`),
      );
      expect(svg.style.getPropertyValue(logoProperties.height)).toBe(
        scaleValue('height', `${height}px`),
      );
      cleanup();
    });
  });
});
