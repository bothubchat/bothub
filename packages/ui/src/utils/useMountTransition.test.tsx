import { useRef } from 'react';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
  MountTransitionOptions,
  useMountTransition,
} from './useMountTransition';

const styles: (string | null)[] = [];

const Host = ({
  open,
  ...options
}: { open: boolean } & Partial<MountTransitionOptions>) => {
  const ref = useRef<HTMLDivElement>(null);
  const { isMounted, style } = useMountTransition(ref, open, {
    from: { opacity: 0, transform: 'scale(0)' },
    enter: { opacity: 1, transform: 'scale(1)' },
    duration: 150,
    ...options,
  });

  return (
    isMounted && (
      <div
        ref={(node) => {
          ref.current = node;
          if (node) {
            styles.push(node.getAttribute('style'));
          }
        }}
        data-testid="element"
        style={style}
      />
    )
  );
};

const opened = 'opacity: 1; transform: scale(1);';
const closed = 'opacity: 0; transform: scale(0);';

describe('useMountTransition', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    styles.length = 0;
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  const getStyle = (container: HTMLElement) =>
    container.querySelector('[data-testid]')?.getAttribute('style') ?? null;

  test('opens from the style the browser has computed', () => {
    const computed: (string | null)[] = [];
    const { getComputedStyle } = window;
    vi.spyOn(window, 'getComputedStyle').mockImplementation((element) => {
      if (element.hasAttribute('data-testid')) {
        computed.push(element.getAttribute('style'));
      }
      return getComputedStyle(element);
    });

    const { container, rerender } = render(<Host open={false} />);
    expect(getStyle(container)).toBeNull();

    rerender(<Host open />);
    expect(styles[0]).toBe(closed);
    expect(computed).toEqual([closed]);
    expect(getStyle(container)).toBe(opened);
  });

  test('open from the start it opens too', () => {
    const { container } = render(<Host open />);

    expect(styles[0]).toBe(closed);
    expect(getStyle(container)).toBe(opened);
  });

  test('is there until the transition has ended', () => {
    const onExited = vi.fn();
    const props = { onExited, leave: { opacity: 0 } };
    const { container, rerender } = render(
      <Host
        open
        {...props}
      />,
    );

    rerender(
      <Host
        open={false}
        {...props}
      />,
    );
    expect(getStyle(container)).toBe('opacity: 0;');

    act(() => vi.advanceTimersByTime(150));
    expect(getStyle(container)).toBe('opacity: 0;');
    expect(onExited).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(50));
    expect(getStyle(container)).toBeNull();
    expect(onExited).toHaveBeenCalledTimes(1);
  });

  test('opened again while it closes, it stays the same element', () => {
    const onExited = vi.fn();
    const { container, rerender } = render(
      <Host
        open
        onExited={onExited}
      />,
    );
    const element = container.firstElementChild;

    rerender(<Host open={false} />);
    act(() => vi.advanceTimersByTime(75));
    rerender(<Host open />);

    expect(container.firstElementChild).toBe(element);
    expect(getStyle(container)).toBe(opened);
    act(() => vi.advanceTimersByTime(1000));
    expect(container.firstElementChild).toBe(element);
    expect(onExited).not.toHaveBeenCalled();
  });

  test('without a duration it is gone at once', () => {
    const onExited = vi.fn();
    const props = { onExited, duration: 0 };
    const { container, rerender } = render(
      <Host
        open
        {...props}
      />,
    );

    rerender(
      <Host
        open={false}
        {...props}
      />,
    );
    expect(getStyle(container)).toBeNull();
    act(() => vi.runAllTimers());
    expect(onExited).toHaveBeenCalledTimes(1);

    rerender(
      <Host
        open
        {...props}
      />,
    );
    expect(getStyle(container)).toBe(opened);
  });

  test('unmounted while it closes, it reports nothing', () => {
    const onExited = vi.fn();
    const { rerender, unmount } = render(
      <Host
        open
        onExited={onExited}
      />,
    );

    rerender(
      <Host
        open={false}
        onExited={onExited}
      />,
    );
    unmount();
    vi.runAllTimers();
    expect(onExited).not.toHaveBeenCalled();
  });
});
