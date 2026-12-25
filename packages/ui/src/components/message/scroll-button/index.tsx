import { useEffect, useState } from 'react';
import { ArrowNarrowDownIcon } from '@/ui/icons/arrow-narrow-down';
import { ScrollbarRef } from '@/ui/components/scrollbar';
import classes from './styles.module.scss';

const visibleClassName = `${classes.root} ${classes.visible}`;

interface IScrollButton {
  scrollbarRef: React.RefObject<ScrollbarRef | null>;
}
export const ScrollButton: React.FC<IScrollButton> = ({ scrollbarRef }) => {
  const [isAtBottom, setIsAtBottom] = useState(false);
  const [isScrollable, setIsScrollable] = useState(false);

  const handleScrollToBottom = () => {
    const el = scrollbarRef.current?.element;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const element = scrollbarRef.current?.element;
    if (!element) {
      return;
    }

    const checkScrollPosition = () => {
      const { scrollHeight, clientHeight, scrollTop } = element;
      const atBottom =
        Math.round(scrollTop + clientHeight) >= scrollHeight - 10;
      const scrollable = scrollHeight > clientHeight;
      setIsAtBottom(atBottom);
      setIsScrollable(scrollable);
    };

    element.addEventListener('scroll', checkScrollPosition);

    // A streaming reply grows the content without any scroll event.
    const resizeObserver =
      typeof ResizeObserver === 'undefined'
        ? null
        : new ResizeObserver(checkScrollPosition);
    resizeObserver?.observe(element);
    Array.from(element.children).forEach((child) => {
      resizeObserver?.observe(child);
    });

    checkScrollPosition();

    return () => {
      element.removeEventListener('scroll', checkScrollPosition);
      resizeObserver?.disconnect();
    };
  }, [scrollbarRef]);

  // Always mounted: it fades and slides in and out instead of popping
  const visible = !isAtBottom && isScrollable;

  return (
    <button
      className={visible ? visibleClassName : classes.root}
      aria-hidden={!visible || undefined}
      tabIndex={visible ? undefined : -1}
      onClick={handleScrollToBottom}
      type="button"
      data-test="scroll-button"
    >
      <ArrowNarrowDownIcon
        size={18}
        className={classes.icon}
      />
    </button>
  );
};
