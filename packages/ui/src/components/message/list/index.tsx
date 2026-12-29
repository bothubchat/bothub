// The CSS of Scrollbar first: the class of the scrolling element overrides
// its height at the same specificity. Its module, not the component: a
// bundler keeps a bare import only of a file with side effects, and the
// package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/scrollbar/styles.module.scss';
import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
} from 'react';
import {
  Scrollbar,
  SetScrollFunction,
  ScrollbarRef,
  ScrollbarShadowsProps,
} from '@/ui/components/scrollbar';
import { useChatWidthStyle } from '@/ui/theme/chat-width';
import { MessagesProvider, MessagesScrollProvider } from './context';
import { ScrollButton } from '../scroll-button';
import classes from './styles.module.scss';

const fullWidthClassName = `${classes.container} ${classes['full-width']}`;

export interface MessagesRef {
  element: Element | null;
  setScroll: SetScrollFunction;
}

export interface MessagesProps extends React.PropsWithChildren {
  className?: string;
  scrollButton?: boolean;
  fullWidth?: boolean;
  startRef?: (node?: Element | null | undefined) => void;
  scrollShadows?: ScrollbarShadowsProps;
}

export const Messages = forwardRef<MessagesRef, MessagesProps>(
  (
    {
      scrollButton = false,
      fullWidth = false,
      className,
      startRef,
      scrollShadows,
      children,
    },
    ref,
  ) => {
    const chatWidthStyle = useChatWidthStyle();
    const scrollbarRef = useRef<ScrollbarRef>(null);
    const setScroll = useCallback<SetScrollFunction>(
      (options) =>
        scrollbarRef.current?.setScroll(options ?? { side: 'bottom' }),
      [],
    );

    useImperativeHandle(
      ref,
      () => ({
        // A getter reads the current element instead of the one at mount.
        get element() {
          return scrollbarRef.current?.element ?? null;
        },
        setScroll,
      }),
      [setScroll],
    );

    return (
      <MessagesProvider setScroll={setScroll}>
        <div
          data-openreplay-masked
          className={className ? `${classes.root} ${className}` : classes.root}
        >
          <Scrollbar
            ref={scrollbarRef}
            className={classes.scroller}
            variant="secondary"
            scrollShadows={scrollShadows}
            withStickyBottom
            defaultStickyBottom
          >
            <div
              className={fullWidth ? fullWidthClassName : classes.container}
              style={fullWidth ? undefined : chatWidthStyle}
            >
              <MessagesScrollProvider scrollbarRef={scrollbarRef}>
                <div className={classes.list}>{children}</div>
              </MessagesScrollProvider>
              <div
                ref={startRef}
                className={classes.start}
              />
            </div>
          </Scrollbar>
          {scrollButton && <ScrollButton scrollbarRef={scrollbarRef} />}
        </div>
      </MessagesProvider>
    );
  },
);

export * from './context';
