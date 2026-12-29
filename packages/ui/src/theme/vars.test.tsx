import React from 'react';
import { describe, expect, test } from 'vitest';
import { renderToString } from 'react-dom/server';
import {
  ServerStyleSheet,
  ThemeProvider as StyledThemeProvider,
  styled,
  useTheme as useStyleTheme,
} from 'styled-components';
import { render } from '@testing-library/react';
import { ThemeProvider } from './index';
import { standardDark, standardLight } from './themes';
import {
  createThemeCssVariables,
  isThemeWithCssVariables,
  themeVar,
  themeVariableName,
  withThemeCssVariablesFlag,
} from './vars';
import { useTheme } from './hook';

const Box = styled.div`
  color: ${({ theme }) => themeVar(theme, 'colors.grayScale.gray4')};
  background: ${({ theme }) => themeVar(theme, 'tokens.surfaceElevated')};
`;

const renderCss = (element: React.ReactElement) => {
  const sheet = new ServerStyleSheet();
  try {
    renderToString(sheet.collectStyles(element));
    return sheet.getStyleTags();
  } finally {
    sheet.seal();
  }
};

describe('theme CSS variables', () => {
  test('variable names follow the theme path', () => {
    expect(themeVariableName('colors.grayScale.gray4')).toBe(
      '--bothub-colors-gray-scale-gray4',
    );
    expect(themeVariableName('tokens.surfaceElevated')).toBe(
      '--bothub-tokens-surface-elevated',
    );
  });

  test('themeVar returns literal values unless the theme is flagged', () => {
    expect(themeVar(standardDark, 'colors.grayScale.gray4')).toBe(
      standardDark.colors.grayScale.gray4,
    );
    expect(
      themeVar(
        withThemeCssVariablesFlag(standardDark),
        'colors.grayScale.gray4',
      ),
    ).toBe('var(--bothub-colors-gray-scale-gray4)');
  });

  test('a theme spread from a flagged one gets literal values', () => {
    const flagged = withThemeCssVariablesFlag(standardDark);

    expect(isThemeWithCssVariables(flagged)).toBe(true);
    expect(isThemeWithCssVariables({ ...flagged })).toBe(false);
  });

  test('every color, default color and token becomes a variable', () => {
    const variables = createThemeCssVariables(standardDark);

    expect(variables['--bothub-colors-accent-primary']).toBe(
      standardDark.colors.accent.primary,
    );
    expect(variables['--bothub-default-colors-base-white']).toBe(
      standardDark.default.colors.base.white,
    );
    expect(variables['--bothub-tokens-surface-elevated']).toBe(
      standardDark.tokens.surfaceElevated,
    );
    expect(variables['--bothub-colors-custom-message-user-background']).toBe(
      standardDark.colors.custom.message.user.background,
    );
  });

  test('ThemeProvider with cssVariables sets them on :root', () => {
    const css = renderCss(
      <ThemeProvider
        mode="light"
        cssVariables
      >
        <Box />
      </ThemeProvider>,
    );

    expect(css).toContain(':root{');
    expect(css).toContain('--bothub-colors-gray-scale-gray4:#F5F6F7;');
    expect(css).toContain('color:var(--bothub-colors-gray-scale-gray4);');
  });

  test('styles are the same in both modes with cssVariables', () => {
    const boxCss = (mode: 'dark' | 'light') =>
      renderCss(
        <ThemeProvider
          mode={mode}
          cssVariables
        >
          <Box />
        </ThemeProvider>,
      ).replace(/:root\{[^}]*\}/, '');

    expect(boxCss('dark')).toBe(boxCss('light'));
  });

  test('nested providers keep literal colors', () => {
    let nestedFlagged: boolean | null = null;
    const Probe = () => {
      nestedFlagged = isThemeWithCssVariables(useTheme());
      return null;
    };

    const css = renderCss(
      <ThemeProvider cssVariables>
        <ThemeProvider
          mode="light"
          cssVariables
        >
          <Probe />
          <Box />
        </ThemeProvider>
      </ThemeProvider>,
    );

    expect(nestedFlagged).toBe(false);
    expect(css).toContain('color:#F5F6F7;');
  });

  test('without cssVariables styles keep literal values', () => {
    const css = renderCss(
      <ThemeProvider mode="dark">
        <Box />
      </ThemeProvider>,
    );

    expect(css).toContain(`color:${standardDark.colors.grayScale.gray4};`);
    expect(css).not.toContain('color:var(');
  });

  test('without cssVariables :root gets every variable too, for static styles', () => {
    const css = renderCss(
      <ThemeProvider mode="light">
        <Box />
      </ThemeProvider>,
    );

    expect(css).toContain(':root{');
    expect(css).toContain(
      `--bothub-tokens-interface-text:${standardLight.tokens.interfaceText};`,
    );
    // A variable no SCSS module of the package reads: an app's may.
    expect(css).toContain('--bothub-colors-custom-message-user-background:');
    expect(css.match(/--bothub-/g)).toHaveLength(
      Object.keys(createThemeCssVariables(standardLight)).length,
    );
  });

  test('only the outermost provider sets variables on :root', () => {
    const css = renderCss(
      <ThemeProvider>
        <ThemeProvider mode="light">
          <Box />
        </ThemeProvider>
      </ThemeProvider>,
    );

    expect(css.match(/:root\{/g)).toHaveLength(1);
    expect(css).toContain(
      `--bothub-colors-gray-scale-gray2:${standardDark.colors.grayScale.gray2};`,
    );
  });
});

describe('nested ThemeProvider variables', () => {
  test('are set on a display: contents wrapper, only the changed ones', () => {
    const { container } = render(
      <ThemeProvider>
        <ThemeProvider mode="light">
          <span data-testid="child" />
        </ThemeProvider>
      </ThemeProvider>,
    );
    const wrapper = container.querySelector<HTMLElement>(
      '[data-bothub-theme]',
    )!;

    expect(wrapper.style.display).toBe('contents');
    expect(wrapper.firstElementChild?.getAttribute('data-testid')).toBe(
      'child',
    );
    expect(
      wrapper.style.getPropertyValue('--bothub-colors-gray-scale-gray2'),
    ).toBe(standardLight.colors.grayScale.gray2);
    // The same in both modes, so not repeated on the wrapper
    expect(
      wrapper.style.getPropertyValue('--bothub-default-colors-base-white'),
    ).toBe('');
  });

  test('the wrapper stays when the themes match, children are not remounted', () => {
    let mounts = 0;
    const Child = () => {
      React.useEffect(() => {
        mounts++;
      }, []);
      return null;
    };
    const element = (mode: 'dark' | 'light') => (
      <ThemeProvider>
        <ThemeProvider mode={mode}>
          <Child />
        </ThemeProvider>
      </ThemeProvider>
    );

    const { container, rerender } = render(element('dark'));
    const wrapper = container.querySelector<HTMLElement>(
      '[data-bothub-theme]',
    )!;
    expect(wrapper.getAttribute('style')).toBe('display: contents;');

    rerender(element('light'));
    rerender(element('dark'));
    expect(mounts).toBe(1);
  });

  test('the root provider renders no wrapper', () => {
    const { container } = render(
      <ThemeProvider>
        <span />
      </ThemeProvider>,
    );

    expect(container.querySelector('[data-bothub-theme]')).toBeNull();
  });
});

describe('stable theme', () => {
  test('styles keep one theme object while useTheme gets the current one', () => {
    const styleThemes: unknown[] = [];
    const modes: string[] = [];
    const Probe = () => {
      styleThemes.push(useStyleTheme());
      modes.push(useTheme().mode);
      return null;
    };
    const element = (mode: 'dark' | 'light') => (
      <ThemeProvider
        mode={mode}
        cssVariables
        stableTheme
      >
        <Probe />
      </ThemeProvider>
    );

    const { rerender } = render(element('dark'));
    rerender(element('light'));

    expect(modes).toEqual(['dark', 'light']);
    expect(styleThemes[0]).toBe(styleThemes[1]);
  });

  test('a styled-components ThemeProvider inside gives its own theme', () => {
    let mode: string | null = null;
    const Probe = () => {
      mode = useTheme().mode;
      return null;
    };

    render(
      <ThemeProvider
        cssVariables
        stableTheme
      >
        <StyledThemeProvider theme={standardLight}>
          <Probe />
        </StyledThemeProvider>
      </ThemeProvider>,
    );

    expect(mode).toBe('light');
  });
});

describe('themeVar paths in the components', () => {
  test('point to existing colors and tokens', async () => {
    const { readdirSync, readFileSync } = await import('fs');
    const { join } = await import('path');
    const sourceRoot = join(__dirname, '..');
    const paths = new Set<string>();

    const walk = (folder: string) => {
      readdirSync(folder, { withFileTypes: true }).forEach((entry) => {
        const entryPath = join(folder, entry.name);
        if (entry.isDirectory()) {
          walk(entryPath);
        } else if (/\.tsx?$/.test(entry.name)) {
          const source = readFileSync(entryPath, 'utf8');
          [
            ...source.matchAll(/themeVar\(\s*[\w.]+,\s*'([^']+)'\s*\)/g),
          ].forEach(([, path]) => paths.add(path));
        }
      });
    };
    walk(sourceRoot);

    // Fewer with every component styled with an SCSS module.
    expect(paths.size).toBeGreaterThan(0);
    const missing = [...paths].filter(
      (path) => typeof themeVar(standardDark, path) !== 'string',
    );
    expect(missing).toEqual([]);
  });
});
