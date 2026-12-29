import { afterEach, describe, expect, test } from 'vitest';
import { cleanup } from '@testing-library/react';
import { customRender } from '@/ui/tests';
import { getStyledCss } from '@/ui/tests/styled-css';
import { ThemePreview, ThemePreviewProps } from './index';
import classes from './styles.module.scss';

const colors: ThemePreviewProps['colors'] = {
  bg: '#000001',
  message: { bg: '#000002', text: '#000003' },
  interface: { bg: '#000004', text: '#000005' },
  icons: '#000006',
  assistant: { text: '#000007' },
  accent: '#000008',
  border: '#000009',
};

describe('ThemePreview', () => {
  afterEach(() => {
    cleanup();
  });

  test('a picture for each screen, shown by its class', () => {
    expect(classes).toEqual({
      root: 'bh-theme-preview',
      desktop: 'bh-theme-preview__desktop',
      tablet: 'bh-theme-preview__tablet',
      mobile: 'bh-theme-preview__mobile',
    });

    const { container } = customRender(<ThemePreview colors={colors} />);
    const screens = [
      ...container.querySelectorAll<HTMLElement>('.bh-theme-preview'),
    ];

    // Siblings without a wrapper: the parent lays them out.
    expect(screens.map((screen) => screen.parentElement)).toEqual([
      container,
      container,
      container,
    ]);
    expect(
      screens.map((screen) => [
        screen.tagName,
        screen.className,
        screen.firstElementChild?.getAttribute('width'),
      ]),
    ).toEqual([
      ['SPAN', 'bh-theme-preview bh-theme-preview__desktop', '750px'],
      ['SPAN', 'bh-theme-preview bh-theme-preview__tablet', '762px'],
      ['SPAN', 'bh-theme-preview bh-theme-preview__mobile', '343px'],
    ]);
  });

  test('every color comes from the props, not from the current theme', () => {
    const { container } = customRender(<ThemePreview colors={colors} />);
    const used = new Set(
      [...container.querySelectorAll('svg *')].flatMap((element) =>
        ['fill', 'stroke']
          .map((name) => element.getAttribute(name))
          .filter((value) => value !== null),
      ),
    );

    expect([...used].sort()).toEqual([
      '#000001',
      '#000002',
      '#000003',
      '#000004',
      '#000006',
      '#000007',
      '#000008',
      '#000009',
      // The title of the chat, always this color.
      '#222B44',
    ]);
  });

  test('renders no styled-components CSS', () => {
    expect(getStyledCss(<ThemePreview colors={colors} />)).toBe('');
  });
});
