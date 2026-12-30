import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { hydrateRoot, Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { act } from 'react';
import { standardLight, ThemeProvider } from '@/ui/theme';
import { BothubGlobalStyle } from '.';

const readHead = (): string[] =>
  [...document.head.querySelectorAll('style')].map(
    ({ textContent }) => textContent ?? '',
  );

describe('BothubGlobalStyle', () => {
  afterEach(() => {
    cleanup();
  });

  test('styles the page from the head, nothing in the tree', () => {
    const { container, rerender, unmount } = render(
      <BothubGlobalStyle
        scale="main"
        margin="0"
      />,
    );
    const [page, margin, scale] = readHead();

    expect(container.innerHTML).toBe('');
    expect(page).toContain('background: var(--bothub-colors-base-black);');
    expect(page).toContain('* { box-sizing: border-box; }');
    expect(margin).toBe('body { margin: 0 !important; }');
    expect(scale).toContain('--bothub-ui-font-size-min: 12px;');
    expect(scale).toContain(
      '@media (max-width: 1060px) { html { --bothub-scale: 0.9; } }',
    );

    rerender(<BothubGlobalStyle scale="dashboard" />);
    const [, dashboard, ...others] = readHead();
    expect(others).toEqual([]);
    expect(dashboard).not.toContain('--bothub-ui-font-size-min');
    expect(dashboard).toContain(
      '@media (max-width: 1060px) { html { --bothub-scale: 0.85; } }',
    );

    unmount();
    expect(readHead()).toEqual([]);
  });

  test('colors the page by a nested theme, which body is outside of', () => {
    const element = (withNested: boolean) => (
      <ThemeProvider>
        <BothubGlobalStyle />
        {withNested && (
          <ThemeProvider mode="light">
            <BothubGlobalStyle />
          </ThemeProvider>
        )}
      </ThemeProvider>
    );
    const { black } = standardLight.colors.base;
    const { rerender } = render(element(true));
    const nested = readHead().at(-1);

    expect(nested).toContain(`background: ${black};`);
    expect(nested).toContain(
      `background: ${standardLight.colors.accent.primaryLight};`,
    );

    rerender(element(false));
    expect(readHead().at(-1)).toContain(
      'background: var(--bothub-colors-base-black);',
    );
  });

  test('is in the server HTML and stays there after hydration', async () => {
    const container = document.createElement('div');
    container.innerHTML = renderToString(<BothubGlobalStyle scale="main" />);
    document.body.append(container);
    const styles = [...container.querySelectorAll('style')];
    expect(styles).toHaveLength(2);

    const errors: unknown[] = [];
    let root: Root;
    await act(async () => {
      root = hydrateRoot(container, <BothubGlobalStyle scale="main" />, {
        onRecoverableError: (error) => errors.push(error),
      });
    });

    expect(errors).toEqual([]);
    expect([...container.querySelectorAll('style')]).toEqual(styles);
    expect(readHead()).toEqual([]);

    act(() => root.unmount());
    container.remove();
  });

  test('a nested theme that mounts after hydration still comes last', async () => {
    const element = (withNested: boolean) => (
      <ThemeProvider>
        <BothubGlobalStyle />
        {withNested && (
          <ThemeProvider mode="light">
            <BothubGlobalStyle />
          </ThemeProvider>
        )}
      </ThemeProvider>
    );
    const container = document.createElement('div');
    container.innerHTML = renderToString(element(false));
    document.body.append(container);
    let root: Root;
    await act(async () => {
      root = hydrateRoot(container, element(false));
    });
    act(() => root.render(element(true)));

    const pages = [...document.querySelectorAll('style')]
      .map(({ textContent }) => textContent ?? '')
      .filter((text) => text.startsWith('body'));
    expect(pages).toHaveLength(2);
    expect(pages[1]).toContain(
      `background: ${standardLight.colors.base.black};`,
    );

    act(() => root.unmount());
    container.remove();
  });
});
