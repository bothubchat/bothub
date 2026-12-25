import { readdirSync, readFileSync } from 'fs';
import path from 'path';
import React from 'react';
import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { Datepicker } from '@/ui/components/datepicker';
import { Drawer } from '@/ui/components/drawer';
import { ThemeProvider, standardLight } from '.';

afterEach(() => {
  cleanup();
});

const gray2 = '--bothub-colors-gray-scale-gray2';

/** The wrapper of a portal in `body` with the text. */
const findScope = (text: string): HTMLElement | null =>
  [...document.body.querySelectorAll<HTMLElement>('body > *')].find((node) =>
    node.textContent?.includes(text),
  ) ?? null;

describe('portals of components inside a nested ThemeProvider', () => {
  const renderNested = (element: React.ReactElement) =>
    render(
      <ThemeProvider>
        <ThemeProvider mode="light">{element}</ThemeProvider>
      </ThemeProvider>,
    );

  test('Drawer', () => {
    renderNested(
      <Drawer
        open
        onClose={() => {}}
      >
        drawer content
      </Drawer>,
    );
    const scope = findScope('drawer content')!;

    expect(scope).toHaveAttribute('data-bothub-theme');
    expect(scope.style.display).toBe('contents');
    expect(scope.style.getPropertyValue(gray2)).toBe(
      standardLight.colors.grayScale.gray2,
    );
  });

  test('Datepicker', () => {
    const { container } = renderNested(
      <Datepicker
        defaultOpen
        range={false}
        onChange={() => {}}
      >
        {(ref) => <span ref={ref}>trigger</span>}
      </Datepicker>,
    );
    const scope = [...document.body.children].find(
      (node) => node !== container && node.matches('[data-bothub-theme]'),
    ) as HTMLElement;

    expect(scope.style.getPropertyValue(gray2)).toBe(
      standardLight.colors.grayScale.gray2,
    );
  });

  test('every createPortal of the package keeps the theme', () => {
    const componentsPath = path.join(__dirname, '../components');
    const files = readdirSync(componentsPath, {
      recursive: true,
      encoding: 'utf8',
    }).filter((file) => /(?<!\.test|\.stories)\.tsx$/.test(file));
    const calls = files.flatMap((file) =>
      readFileSync(path.join(componentsPath, file), 'utf8')
        .split(/createPortal\(\s*/)
        .slice(1)
        .map((rest) => [file, rest.slice(0, 17)]),
    );

    expect(calls.length).toBeGreaterThan(4);
    expect(calls.filter(([, start]) => start !== '<NestedThemeScope')).toEqual(
      [],
    );
  });
});
