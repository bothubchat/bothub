import { animated, useTransition } from '@react-spring/web';
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  type PropsWithChildren,
  type ReactNode,
  type Ref,
} from 'react';
import { useEventCallback, useEscapeLayer } from '@/ui/utils';
import { Typography } from '@/ui/components/typography';
import { CloseIcon } from '@/ui/icons/close';
import { Scrollbar } from '@/ui/components/scrollbar';
import { modalWindowBodyScrollShadows } from './scroll-shadows';
// The CSS of Typography first: the title overrides its font at the same
// specificity. Its module, not the component: a bundler keeps a bare import
// only of a file with side effects, and the package marks the compiled SCSS
// (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
// The body's scrollbar class overrides the size of Scrollbar's element
// (`width` / `height: inherit`) at the same specificity: its CSS first too.
import '@/ui/components/scrollbar/styles.module.scss';
import classes from './styles.module.scss';

export type ModalCloseEventHandler = () => unknown;

export type ModalWindowlProps = {
  open: boolean;
  title?: ReactNode;
  scrollbar?: boolean;
  images?: ReactNode;
  className?: string;
  hideCloseButton?: boolean;
  onClose?: ModalCloseEventHandler;
  onHeightChange?: (height: number) => void;
  /** Called after the close animation has finished */
  onExited?: () => void;
  'aria-label'?: string;
  closeAriaLabel?: string;
} & PropsWithChildren;

const focusableSelector = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
  '[contenteditable="true"]',
].join(',');

const getFocusableElements = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>(focusableSelector));

function assignRef<T>(ref: Ref<T> | undefined, value: T | null): void {
  if (typeof ref === 'function') {
    ref(value);
  } else if (ref != null) {
    ref.current = value;
  }
}

export const ModalWindow = forwardRef<HTMLDivElement, ModalWindowlProps>(
  (
    {
      children,
      open,
      title = null,
      scrollbar = false,
      images,
      className,
      hideCloseButton = false,
      onClose,
      onHeightChange,
      onExited,
      'aria-label': ariaLabel,
      closeAriaLabel,
    },
    ref,
  ) => {
    const titleId = useId();
    const modalWindowRef = useRef<HTMLDivElement | null>(null);
    const resizeObserverRef = useRef<ResizeObserver | null>(null);

    const setModalWindowRef = useCallback(
      (node: HTMLDivElement | null) => {
        resizeObserverRef.current?.disconnect();
        resizeObserverRef.current = null;

        modalWindowRef.current = node;
        assignRef(ref, node);

        if (node) {
          onHeightChange?.(node.getBoundingClientRect().height);
          const observer = new ResizeObserver(() => {
            if (modalWindowRef.current) {
              onHeightChange?.(
                modalWindowRef.current.getBoundingClientRect().height,
              );
            }
          });
          observer.observe(node);
          resizeObserverRef.current = observer;
        }
      },
      [onHeightChange, ref],
    );

    useEscapeLayer(open, () => {
      onClose?.();
    });

    // Move focus into the dialog and give it back to the opener on close
    useEffect(() => {
      if (!open) {
        return;
      }

      const previouslyFocused =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      const node = modalWindowRef.current;

      if (node && !node.contains(document.activeElement)) {
        node.focus({ preventScroll: true });
      }

      return () => {
        if (previouslyFocused?.isConnected) {
          previouslyFocused.focus({ preventScroll: true });
        }
      };
    }, [open]);

    // Keep Tab inside the dialog
    const handleKeyDown = useCallback(
      (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.key !== 'Tab') {
          return;
        }

        const focusable = getFocusableElements(event.currentTarget);
        if (focusable.length === 0) {
          event.preventDefault();
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;

        if (
          event.shiftKey &&
          (active === first || active === event.currentTarget)
        ) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && active === last) {
          event.preventDefault();
          first.focus();
        }
      },
      [],
    );

    const handleExited = useEventCallback(onExited);

    const modalTransition = useTransition(open, {
      from: { opacity: 0, transform: 'scale(0.9)' },
      enter: { opacity: 1, transform: 'scale(1)' },
      leave: { opacity: 0, transform: 'scale(0.9)' },
      config: { duration: 200 },
      onDestroyed: (item) => {
        if (item) {
          handleExited();
        }
      },
    });

    const content = <div className={classes.content}>{children}</div>;
    const windowClassName = className
      ? `${classes.root} ${className}`
      : classes.root;

    return modalTransition(
      (style, item) =>
        item && (
          <animated.div
            ref={setModalWindowRef}
            style={style}
            className={windowClassName}
            role="dialog"
            aria-modal="true"
            aria-labelledby={typeof title === 'string' ? titleId : undefined}
            aria-label={typeof title === 'string' ? undefined : ariaLabel}
            tabIndex={-1}
            onKeyDown={handleKeyDown}
          >
            {images}
            <div className={classes.body}>
              {typeof title === 'string' ? (
                <Typography
                  id={titleId}
                  className={classes.title}
                >
                  {title}
                </Typography>
              ) : (
                title
              )}
              {!hideCloseButton && (
                <button
                  type="button"
                  className={classes['close-button']}
                  onClick={onClose}
                  aria-label={closeAriaLabel}
                  data-test="close modal"
                >
                  <CloseIcon size={24} />
                </button>
              )}
              <div className={classes['body-content']}>
                {scrollbar ? (
                  <Scrollbar
                    className={classes['body-scrollbar']}
                    variant="secondary"
                    overflow="auto"
                    scrollShadows={modalWindowBodyScrollShadows}
                  >
                    {content}
                  </Scrollbar>
                ) : (
                  content
                )}
              </div>
            </div>
          </animated.div>
        ),
    );
  },
);
