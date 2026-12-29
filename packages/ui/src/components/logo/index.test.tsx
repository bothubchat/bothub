import React from 'react';
import { describe, test, expect, afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet } from 'styled-components';
import { scaleValue } from '@/ui/styles/scale/static';
import { customRender, TestProvider } from '@/ui/tests';
import { THEMES } from '@/ui/theme';
import { Logo } from '.';
import { logoProperties } from './properties';
import classes from './styles.module.scss';

afterEach(() => {
  cleanup();
});

describe('logo', () => {
  test('the classes are those of the SCSS module', () => {
    expect(classes).toEqual({ root: 'bh-logo' });
  });

  test('the size is scaled like the px of a styled component', () => {
    const { container } = customRender(<Logo size={20} />);
    const svg = container.querySelector('svg')!;
    const width = 20 * 3.3448;

    expect(svg).toHaveClass('bh-logo');
    expect(svg).toHaveAttribute('width', String(width));
    expect(svg).toHaveAttribute('height', '20');
    expect(svg.style.getPropertyValue(logoProperties.width)).toBe(
      scaleValue('width', `${width}px`),
    );
    expect(svg.style.getPropertyValue(logoProperties.height)).toBe(
      scaleValue('height', '20px'),
    );
    expect(svg.style.getPropertyValue(logoProperties.height)).toContain(
      'var(--bothub-scale, 1)',
    );
  });

  test('the default size and aria-label', () => {
    const { container } = customRender(<Logo aria-label="BotHub" />);
    const svg = container.querySelector('svg')!;

    expect(svg).toHaveAttribute('height', '29');
    expect(svg).toHaveAttribute('aria-label', 'BotHub');
  });

  test('the colors come from the theme', () => {
    const fills = (mode: 'dark' | 'light') => {
      const { container } = customRender(<Logo />, {
        providerProps: { children: null, theme: { mode } },
      });
      const result = Array.from(
        container.querySelectorAll('path, rect'),
        (element) => element.getAttribute('fill'),
      );
      cleanup();
      return result;
    };
    const { dark, light } = THEMES.standard;

    expect(fills('dark')).toEqual([
      ...Array(3).fill(dark.default.colors.base.white),
      dark.colors.accent.primary,
      ...Array(3).fill(dark.default.colors.base.white),
    ]);
    expect(fills('light')).toEqual([
      ...Array(3).fill('#133985'),
      light.colors.accent.primary,
      ...Array(3).fill(light.default.colors.base.white),
    ]);
  });

  test('renders no styled-components CSS', () => {
    const collect = (element: React.ReactElement) => {
      const sheet = new ServerStyleSheet();
      try {
        renderToString(sheet.collectStyles(element));
        return sheet.getStyleTags();
      } finally {
        sheet.seal();
      }
    };

    // The provider's global styles only.
    expect(
      collect(
        <TestProvider disableGlobalStyle>
          <Logo />
        </TestProvider>,
      ),
    ).toBe(collect(<TestProvider disableGlobalStyle>{null}</TestProvider>));
  });
});
