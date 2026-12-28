import { fireEvent } from '@testing-library/react';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { css, ServerStyleSheet, styled } from 'styled-components';
import { describe, expect, test, vi } from 'vitest';
import { customRender } from '@/ui/tests';
import { ThemeProvider } from '@/ui/theme';
import {
  BadgeProgress,
  BadgeProgressBackground,
  BadgeProgressContent,
  BadgeProgressLine,
  BadgeProgressLineFilled,
  BadgeProgressStyled,
  BadgeProgressText,
  BadgeProgressTextBold,
} from '.';
import { getBadgeProgressLoaderColor } from './class-names';

describe('BadgeProgress', () => {
  test('renders the classes of the SCSS module, the progress inline', () => {
    const { container } = customRender(
      <BadgeProgress
        value={30}
        min={10}
        max={50}
        className="custom"
        data-test="badge"
      >
        text
      </BadgeProgress>,
    );
    const root = container.firstElementChild!;
    const [background, content] = Array.from(root.children);
    const line = background.firstElementChild!;

    expect(root.className).toBe(
      'bh-badge-progress bh-badge-progress__primary custom',
    );
    expect(root).toHaveAttribute('data-test', 'badge');
    expect(background.className).toBe('bh-badge-progress__background');
    expect(line.className).toBe(
      'bh-badge-progress__line bh-badge-progress__line-primary',
    );
    expect(line.firstElementChild).toHaveClass(
      'bh-badge-progress__line-filled',
    );
    expect(line.firstElementChild).toHaveStyle({ width: '50%' });
    expect(content.querySelector('svg')).toHaveClass('bh-icon__size-16');
    expect(content.lastElementChild).toHaveClass(
      'bh-typography__body-s-regular',
      'bh-badge-progress__text',
    );
    expect(content.lastElementChild).toHaveTextContent('text');
  });

  test('any color but primary: a white line under black texts', () => {
    const { container } = customRender(<BadgeProgress color="white-green" />);
    const root = container.firstElementChild!;

    expect(root.className).toBe('bh-badge-progress bh-badge-progress__white');
    expect(root.querySelector('.bh-badge-progress__line')).toHaveClass(
      'bh-badge-progress__line-white',
    );
    // Without a value there is no progress.
    expect(root.querySelector('.bh-badge-progress__line-filled')).toBeNull();
  });

  test('the loader: a theme color by name, any other color as it is', () => {
    expect(getBadgeProgressLoaderColor('primary')).toBe(
      'var(--bothub-default-colors-base-white)',
    );
    expect(getBadgeProgressLoaderColor('white-green')).toBe(
      'var(--bothub-colors-gpt3)',
    );
    expect(getBadgeProgressLoaderColor('white-purple')).toBe(
      'var(--bothub-colors-gpt4)',
    );
    expect(getBadgeProgressLoaderColor('white-blue')).toBe(
      'var(--bothub-colors-accent-primary)',
    );
    expect(getBadgeProgressLoaderColor('#123456')).toBe('#123456');
    expect(getBadgeProgressLoaderColor('constructor')).toBe('constructor');
  });

  test('the texts the apps pass as children have the classes it colors', () => {
    const { getByText } = customRender(
      <BadgeProgress>
        <BadgeProgressText>
          <BadgeProgressTextBold>model</BadgeProgressTextBold> generates
        </BadgeProgressText>
      </BadgeProgress>,
    );

    expect(getByText('model')).toHaveClass(
      'bh-typography__body-s-medium',
      'bh-badge-progress__text-bold',
    );
    expect(getByText('model').parentElement).toHaveClass(
      'bh-badge-progress__text',
    );
  });

  test('styled() with forwardedAs, the mouse handlers and the ref keep working', () => {
    const Wrapped = styled(BadgeProgress)`
      margin: 3px;
    `;
    const onMouseEnter = vi.fn();
    const { container } = customRender(
      <Wrapped
        forwardedAs="section"
        onMouseEnter={onMouseEnter}
      />,
    );
    const root = container.firstElementChild!;

    expect(root.tagName).toBe('SECTION');
    expect(root).toHaveClass('bh-badge-progress');
    expect(root.classList.length).toBeGreaterThan(2);
    fireEvent.mouseEnter(root);
    expect(onMouseEnter).toHaveBeenCalledTimes(1);
  });

  test('the styled parts select the elements of a badge', () => {
    const rules = css`
      ${BadgeProgressStyled} ${BadgeProgressBackground} ${BadgeProgressLine} ${BadgeProgressLineFilled} ${BadgeProgressContent} ${BadgeProgressText} ${BadgeProgressTextBold} {
        color: red;
      }
    `.join('');

    expect(rules.match(/\.bh-badge-progress[\w-]*/g)).toEqual([
      '.bh-badge-progress',
      '.bh-badge-progress__background',
      '.bh-badge-progress__line',
      '.bh-badge-progress__line-filled',
      '.bh-badge-progress__content',
      '.bh-badge-progress__text',
      '.bh-badge-progress__text-bold',
    ]);
  });

  test('renders no styled-components classes', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(
          <ThemeProvider>
            <BadgeProgress value={5}>text</BadgeProgress>
          </ThemeProvider>,
        ),
      );

      expect(html).toContain('bh-badge-progress__line-filled');
      expect(html).not.toMatch(/class="[^"]*\bsc-/);
    } finally {
      sheet.seal();
    }
  });
});
