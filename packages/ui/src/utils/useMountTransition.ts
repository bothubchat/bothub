import { CSSProperties, RefObject, useEffect, useState } from 'react';
import { useEventCallback } from './useEventCallback';
import { useIsomorphicLayoutEffect } from './useIsomorphicLayoutEffect';

// A CSS transition starts in the frame after the style changes and has to end
// before the element is gone.
const frame = 20;

export interface MountTransitionOptions {
  /** The style it opens from. */
  from: CSSProperties;
  /** The style while it is open. */
  enter: CSSProperties;
  /** The style it closes to, `from` by default. */
  leave?: CSSProperties;
  /**
   * How long it closes, in ms: the duration of the CSS transition of the
   * element. With 0 it is gone at once.
   */
  duration: number;
  /** Called when the element is gone. */
  onExited?: () => void;
}

export interface MountTransition {
  /** Whether to render the element: while open and until it has closed. */
  isMounted: boolean;
  style: CSSProperties;
}

/**
 * Opens and closes an element (`ref`) with a CSS transition. The CSS of the
 * element says which properties change and how (`transition: opacity 150ms
 * linear`), this hook mounts it, sets the values and unmounts it once it has
 * closed. Closed halfway, it goes back from where it is.
 */
export const useMountTransition = (
  ref: RefObject<HTMLElement | null>,
  isOpen: boolean,
  { from, enter, leave = from, duration, onExited }: MountTransitionOptions,
): MountTransition => {
  // `mounted` has the style to open from, for no longer than it takes the
  // browser to compute it: without it there is nothing to change from.
  const [stage, setStage] = useState<'unmounted' | 'mounted' | 'ready'>(
    isOpen ? 'mounted' : 'unmounted',
  );
  if (isOpen && stage === 'unmounted') {
    setStage('mounted');
  }

  useIsomorphicLayoutEffect(() => {
    if (stage === 'mounted') {
      if (ref.current) {
        // Computes the style: reading it is enough.
        // eslint-disable-next-line @typescript-eslint/no-unused-expressions
        getComputedStyle(ref.current).opacity;
      }
      setStage('ready');
    }
  }, [ref, stage]);

  const handleExited = useEventCallback(onExited);

  useEffect(() => {
    if (isOpen || stage === 'unmounted') {
      return;
    }

    const timeout = setTimeout(
      () => {
        setStage('unmounted');
        handleExited();
      },
      duration && duration + frame,
    );
    return () => clearTimeout(timeout);
  }, [isOpen, stage, duration, handleExited]);

  let style = leave;
  if (isOpen) {
    style = stage === 'ready' ? enter : from;
  }

  return {
    isMounted: isOpen || (stage !== 'unmounted' && duration > 0),
    style,
  };
};
