import { cleanup, render } from '@testing-library/react';
import React from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { InputMessage } from '@/ui/components/input-message';
import { Messages } from '@/ui/components/message';
import { scaleValue } from '@/ui/styles/scale/static';
import { ChatWidthProvider, ThemeProvider } from '.';
import { chatWidthProperty } from './chat-width';

beforeEach(() => {
  // jsdom has no ResizeObserver, the scrollbar needs it
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}

      unobserve() {}

      disconnect() {}
    },
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const chat = (
  <>
    <Messages>message</Messages>
    <InputMessage />
  </>
);

const readWidths = (container: HTMLElement) =>
  ['.bh-message-list__container', '.bh-input-message'].map((selector) => {
    const element = container.querySelector<HTMLElement>(selector)!;
    expect(getComputedStyle(element).maxWidth).toContain(
      `var(${chatWidthProperty},`,
    );
    return element.style.getPropertyValue(chatWidthProperty);
  });

describe('the width of the chat column', () => {
  test('is a constant of the CSS', () => {
    const { container } = render(<ThemeProvider>{chat}</ThemeProvider>);

    expect(readWidths(container)).toEqual(['', '']);
    expect(
      getComputedStyle(container.querySelector('.bh-input-message')!).maxWidth,
    ).toContain(scaleValue('max-width', '1260px'));
  });

  test('is the one of ChatWidthProvider, scaled', () => {
    // client: real pixels, whatever the scale is.
    const width = 'calc(1000px / var(--bothub-scale, 1))';
    const { container, rerender } = render(
      <ThemeProvider>
        <ChatWidthProvider width={width}>{chat}</ChatWidthProvider>
      </ThemeProvider>,
    );

    const scaled = scaleValue('max-width', width);
    expect(scaled).toMatch(/\* 1000px\) \/ var\(--bothub-scale, 1\)\)$/);
    expect(readWidths(container)).toEqual([scaled, scaled]);

    rerender(
      <ThemeProvider>
        <ChatWidthProvider width="760px">{chat}</ChatWidthProvider>
      </ThemeProvider>,
    );
    const start = scaleValue('max-width', '760px');
    expect(readWidths(container)).toEqual([start, start]);
  });

  test('a full-width feed has none', () => {
    const { container } = render(
      <ThemeProvider>
        <Messages fullWidth>message</Messages>
      </ThemeProvider>,
    );
    const column = container.querySelector<HTMLElement>(
      '.bh-message-list__container',
    )!;

    expect(column.getAttribute('style')).toBeNull();
    expect(getComputedStyle(column).maxWidth).toBe('none');
  });
});
