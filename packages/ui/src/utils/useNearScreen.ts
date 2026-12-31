import { RefObject, useEffect, useState } from 'react';

/**
 * Whether an element (`ref`) is on the screen or within one screen of it. It
 * stays so once it was. Always `true` when not `enabled`; without
 * IntersectionObserver from the first effect.
 */
export const useNearScreen = (
  ref: RefObject<Element | null>,
  enabled: boolean,
): boolean => {
  const [isNear, setIsNear] = useState(!enabled);
  const isWaiting = enabled && !isNear;

  useEffect(() => {
    if (!isWaiting || !ref.current) {
      return;
    }
    if (typeof IntersectionObserver === 'undefined') {
      setIsNear(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some(({ isIntersecting }) => isIntersecting)) {
          setIsNear(true);
        }
      },
      { rootMargin: '100% 0px' },
    );
    observer.observe(ref.current);

    return () => observer.disconnect();
  }, [ref, isWaiting]);

  return !isWaiting;
};
