import React from 'react';
import { afterEach, describe, expect, test } from 'vitest';
import { renderToString } from 'react-dom/server';
import { cleanup, render } from '@testing-library/react';
import { ThemeProvider } from './index';
import { standardDark, standardLight } from './themes';
import {
  createThemeCssVariables,
  getThemeValue,
  themeVar,
  themeVariableName,
} from './vars';
import { useTheme } from './hook';

afterEach(() => {
  cleanup();
});

describe('theme CSS variables', () => {
  test('variable names follow the theme path', () => {
    expect(themeVariableName('colors.grayScale.gray4')).toBe(
      '--bothub-colors-gray-scale-gray4',
    );
    expect(themeVariableName('tokens.surfaceElevated')).toBe(
      '--bothub-tokens-surface-elevated',
    );
    expect(themeVar('colors.grayScale.gray4')).toBe(
      'var(--bothub-colors-gray-scale-gray4)',
    );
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
});

describe('ThemeProvider', () => {
  const getRootStyles = () =>
    [...document.head.querySelectorAll('style')]
      .map(({ textContent }) => textContent)
      .filter((text) => text?.startsWith(':root'));

  test('sets every variable on :root, in one style of the head', () => {
    const { container, unmount } = render(
      <ThemeProvider mode="light">
        <i />
      </ThemeProvider>,
    );
    const [css, ...others] = getRootStyles();

    expect(others).toEqual([]);
    expect(css).toContain(
      `--bothub-tokens-interface-text: ${standardLight.tokens.interfaceText};`,
    );
    expect(css!.match(/--bothub-/g)).toHaveLength(
      Object.keys(createThemeCssVariables(standardLight)).length,
    );
    expect(container.innerHTML).toBe('<i></i>');

    unmount();
    expect(getRootStyles()).toEqual([]);
  });

  test('a switch of the theme changes the text of the same style', () => {
    const { rerender } = render(<ThemeProvider mode="dark" />);
    const style = document.head.lastElementChild!;
    expect(style.textContent).toContain(standardDark.tokens.interfaceText);

    rerender(<ThemeProvider mode="light" />);
    expect(document.head.lastElementChild).toBe(style);
    expect(style.textContent).toContain(standardLight.tokens.interfaceText);
  });

  test('only the outermost provider sets variables on :root', () => {
    render(
      <ThemeProvider>
        <ThemeProvider mode="light" />
      </ThemeProvider>,
    );

    expect(getRootStyles()).toHaveLength(1);
    expect(getRootStyles()[0]).toContain(
      `--bothub-colors-gray-scale-gray2: ${standardDark.colors.grayScale.gray2};`,
    );
  });

  test('server HTML has the variables in front of the children', () => {
    expect(
      renderToString(
        <ThemeProvider>
          <i />
        </ThemeProvider>,
      ),
    ).toMatch(/^<style>:root \{ --bothub-[^<]*\}<\/style><i><\/i>$/);
  });

  test('useTheme gives the theme of the nearest provider', () => {
    const modes: string[] = [];
    const Probe = () => {
      modes.push(useTheme().mode);
      return null;
    };
    render(
      <ThemeProvider>
        <Probe />
        <ThemeProvider mode="light">
          <Probe />
        </ThemeProvider>
      </ThemeProvider>,
    );

    expect(modes).toEqual(['dark', 'light']);
    expect(() => renderToString(<Probe />)).toThrow(/ThemeProvider/);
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
            ...source.matchAll(
              /(?:themeVar|themeVariableName)\(\s*'([^']+)',?\s*\)/g,
            ),
          ].forEach(([, path]) => paths.add(path));
        }
      });
    };
    walk(sourceRoot);

    expect(paths.size).toBeGreaterThan(10);
    const missing = [...paths].filter(
      (path) => typeof getThemeValue(standardDark, path) !== 'string',
    );
    expect(missing).toEqual([]);
  });
});
