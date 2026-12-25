import React, {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { findNearestScrollableParent, useEscapeLayer } from '@/ui/utils';
import { Button, ButtonProps } from '../button';
import { Portal } from '../portal';
import { Scrollbar } from '../scrollbar';
import { MenuPosition } from './types';
import { getMenuContentClassName, menuClasses as classes } from './class-names';
import { getMenuCoords, MenuCoords } from './utils/getMenuCoords';

export type { MenuPosition } from './types';

type BaseMenuProps = {
  children: React.ReactNode;
  trigger?: React.ReactNode;
  buttonLabel?: string;
  buttonProps?: Omit<ButtonProps, 'children' | 'onClick'>;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  closeOnContentClick?: boolean;
  closeOnScroll?: boolean;
  position?: MenuPosition;
  offset?: number;
  viewportPadding?: number;
  flip?: boolean;
  matchTriggerWidth?: boolean;
  disablePortal?: boolean;
  className?: string;
};

export type MenuProps = BaseMenuProps &
  Omit<React.ComponentProps<'div'>, keyof BaseMenuProps>;

// What a styled() wrapper may pass on besides the div props: with
// `forwardedAs` it picks the root element as `as`, like it did when Menu
// rendered a styled root. `theme` and `forwardedAs` never reached the DOM.
type StyledComponentProps = {
  as?: React.ElementType;
  forwardedAs?: unknown;
  theme?: unknown;
};

const defaultCoords: MenuCoords = { top: 0, left: 0 };

const isSameCoords = (a: MenuCoords, b: MenuCoords) =>
  a.top === b.top && a.left === b.left && a.minWidth === b.minWidth;

/**
 * A button (or a custom trigger) that opens a menu next to it, in a portal
 * by default. Styled with an SCSS module.
 */
export const Menu: React.FC<MenuProps> = ({
  children,
  trigger,
  buttonLabel = 'Меню',
  buttonProps,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  closeOnContentClick = false,
  closeOnScroll = true,
  position = 'left',
  offset = 8,
  viewportPadding = 8,
  flip = true,
  matchTriggerWidth = false,
  disablePortal = false,
  className,
  ...props
}) => {
  const isControlled = controlledOpen !== undefined;
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = isControlled ? controlledOpen : internalOpen;

  const [coords, setCoords] = useState<MenuCoords>(defaultCoords);
  const [contentVisible, setContentVisible] = useState(false);

  const triggerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  // The portal mounts the content a render later, so effects that need it
  // wait for this state instead of reading the ref too early
  const [contentElement, setContentElement] = useState<HTMLDivElement | null>(
    null,
  );

  const setContentRef = useCallback((node: HTMLDivElement | null) => {
    contentRef.current = node;
    setContentElement(node);
  }, []);

  const triggerId = useId();
  const contentId = useId();

  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) {
        setInternalOpen(next);
      }
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );

  const toggle = useCallback(() => {
    setOpen(!isOpen);
  }, [isOpen, setOpen]);

  const updatePosition = useCallback(() => {
    const triggerEl = triggerRef.current;
    const contentEl = contentRef.current;

    if (!triggerEl || !contentEl) return false;

    const triggerRect = triggerEl.getBoundingClientRect();
    // offsetWidth/offsetHeight — без влияния transform scale(0.98)
    const dropdownWidth = contentEl.offsetWidth;
    const dropdownHeight = contentEl.offsetHeight;

    if (dropdownWidth <= 0 || dropdownHeight <= 0) {
      return false;
    }

    const menuCoords = getMenuCoords({
      triggerRect,
      dropdownWidth,
      dropdownHeight,
      position,
      offset,
      viewportPadding,
      flip,
      matchTriggerWidth,
    });

    if (disablePortal && contentRef.current) {
      const contentOffsetParent = contentRef.current
        .offsetParent as HTMLElement | null;
      const offsetRect = contentOffsetParent?.getBoundingClientRect() ?? {
        top: 0,
        left: 0,
      };

      const nextCoords: MenuCoords = {
        top: menuCoords.top - offsetRect.top,
        left: menuCoords.left - offsetRect.left,
        ...(menuCoords.minWidth !== undefined && {
          minWidth: menuCoords.minWidth,
        }),
      };
      setCoords((prev) => (isSameCoords(prev, nextCoords) ? prev : nextCoords));
    } else {
      setCoords((prev) => (isSameCoords(prev, menuCoords) ? prev : menuCoords));
    }

    return true;
  }, [
    disablePortal,
    flip,
    matchTriggerWidth,
    offset,
    position,
    viewportPadding,
  ]);

  useLayoutEffect(() => {
    if (!isOpen) {
      setContentVisible(false);
      setCoords(defaultCoords);
      return;
    }

    setContentVisible(false);

    let frameId = 0;
    let attempts = 0;
    const maxAttempts = 5;

    const tryPosition = () => {
      attempts += 1;
      const positioned = updatePosition();

      if (positioned) {
        setContentVisible(true);
        return;
      }

      if (attempts < maxAttempts) {
        frameId = requestAnimationFrame(tryPosition);
      }
    };

    tryPosition();

    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [isOpen, contentElement, updatePosition]);

  useEffect(() => {
    if (!isOpen || !contentElement) {
      return;
    }

    let frameId = 0;
    const schedulePositionUpdate = () => {
      if (frameId) {
        return;
      }

      frameId = requestAnimationFrame(() => {
        frameId = 0;
        updatePosition();
      });
    };

    const resizeObserver = new ResizeObserver(() => {
      updatePosition();
    });

    const observeTarget = measureRef.current ?? contentElement;
    resizeObserver.observe(observeTarget);

    if (contentElement !== observeTarget) {
      resizeObserver.observe(contentElement);
    }

    const handleScroll = (event: Event) => {
      // Scrolling the menu itself doesn't move it
      if (
        event.target instanceof Node &&
        contentElement.contains(event.target)
      ) {
        return;
      }

      schedulePositionUpdate();
    };

    window.addEventListener('resize', schedulePositionUpdate);
    window.addEventListener('scroll', handleScroll, true);

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', schedulePositionUpdate);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [isOpen, contentElement, updatePosition]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      if (triggerRef.current?.contains(target)) {
        return;
      }

      if (contentRef.current?.contains(target)) {
        return;
      }

      setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, setOpen]);

  useEscapeLayer(isOpen, () => {
    setOpen(false);
  });

  useEffect(() => {
    if (!isOpen || !closeOnScroll || !triggerRef.current) {
      return;
    }

    const scrollParent = findNearestScrollableParent(triggerRef.current);

    if (!scrollParent) {
      return;
    }

    const handleScroll = () => {
      setOpen(false);
    };

    scrollParent.addEventListener('scroll', handleScroll);

    return () => {
      scrollParent.removeEventListener('scroll', handleScroll);
    };
  }, [closeOnScroll, isOpen, setOpen]);

  const handleTriggerClick = useCallback(
    (event: React.MouseEvent) => {
      event.stopPropagation();
      toggle();
    },
    [toggle],
  );

  const renderedTrigger = useMemo(() => {
    if (!trigger) {
      return null;
    }

    if (!React.isValidElement(trigger)) {
      return trigger;
    }

    const triggerElement = trigger as React.ReactElement<{
      onClick?: React.MouseEventHandler;
      id?: string;
      'aria-expanded'?: boolean;
      'aria-haspopup'?:
        | boolean
        | 'true'
        | 'false'
        | 'menu'
        | 'dialog'
        | 'listbox';
      'aria-controls'?: string;
    }>;

    const triggerOnClick = triggerElement.props.onClick;

    return React.cloneElement(triggerElement, {
      id: triggerElement.props.id ?? triggerId,
      'aria-expanded': isOpen,
      'aria-haspopup': 'menu',
      'aria-controls': isOpen ? contentId : undefined,
      onClick: (event: React.MouseEvent) => {
        triggerOnClick?.(event);
        if (!event.defaultPrevented) {
          toggle();
        }
      },
    });
  }, [contentId, isOpen, toggle, trigger, triggerId]);

  const MenuPortalWrapper = disablePortal ? React.Fragment : Portal;

  const menuContent = isOpen ? (
    // The same element as the former styled content: not focusable itself,
    // its items are.
    // eslint-disable-next-line jsx-a11y/interactive-supports-focus
    <div
      ref={setContentRef}
      id={contentId}
      role="menu"
      className={getMenuContentClassName({
        visible: contentVisible,
        position,
        disablePortal,
      })}
      style={{
        top: coords.top,
        left: coords.left,
        ...(coords.minWidth !== undefined && {
          minWidth: coords.minWidth,
        }),
      }}
      onClick={() => {
        if (closeOnContentClick) {
          setOpen(false);
        }
      }}
    >
      <Scrollbar
        variant="secondary"
        className={classes.scrollbar}
      >
        <div
          ref={measureRef}
          className={classes.inner}
        >
          {children}
        </div>
      </Scrollbar>
    </div>
  ) : null;

  const {
    as: Component = 'div',
    ...rootProps
  }: typeof props & StyledComponentProps = props;
  delete rootProps.forwardedAs;
  delete rootProps.theme;

  return (
    <Component
      {...rootProps}
      className={className ? `${classes.root} ${className}` : classes.root}
    >
      <div
        ref={triggerRef}
        className={classes.trigger}
      >
        {renderedTrigger ?? (
          <Button
            {...buttonProps}
            id={triggerId}
            aria-expanded={isOpen}
            aria-haspopup="menu"
            aria-controls={isOpen ? contentId : undefined}
            onClick={handleTriggerClick}
          >
            {buttonLabel}
          </Button>
        )}
      </div>

      {menuContent && <MenuPortalWrapper>{menuContent}</MenuPortalWrapper>}
    </Component>
  );
};
