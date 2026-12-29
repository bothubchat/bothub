import React, { forwardRef, memo, useCallback, useMemo } from 'react';
import { useTheme } from '@/ui/theme';
import { IconProvider, isIconComponent } from '@/ui/components/icon';
import {
  ButtonComponent,
  ButtonCorner,
  ButtonSize,
  ButtonVariant,
} from './types';
import { useTooltip } from '@/ui/components/tooltip/context';
import { Skeleton } from '@/ui/components/skeleton';
import { InfoIcon } from '@/ui/icons/info';
import { isBrightColor } from './utils';
import {
  buttonProperties,
  getButtonClassName,
  getButtonTextClassName,
} from './class-names';

export type ButtonProps = Omit<
  React.ComponentProps<'button'>,
  'ref' | 'onAnimationStart' | 'onDrag' | 'onDragStart' | 'onDragEnd'
> & {
  disabled?: boolean;
  fullWidth?: boolean;
  variant?: ButtonVariant;
  component?: ButtonComponent;
  size?: ButtonSize;
  corner?: ButtonCorner;
  startIcon?: React.ReactNode | null;
  endIcon?: React.ReactNode | null;
  iconSize?: number;
  iconFill?: string;
  skeleton?: boolean;
  htmlFor?: string;
  href?: string;
  to?: string;
  color?: string;
  disableHoverColor?: boolean;
  children?: React.ReactNode;
};

const skeletonOpacity: [number, number] = [0.15, 0.45];

// What a styled() wrapper may pass on besides the button props: `as` (its
// `forwardedAs`) never changed the element, that is `component`; `theme`
// never reached the DOM.
type StyledComponentProps = {
  as?: unknown;
  forwardedAs?: unknown;
  theme?: unknown;
};

/**
 * A button of the design system. Styled with an SCSS module: classes for its
 * variant, size and state, `color` (and the `iconFill` of an icon `text`
 * button) as custom properties set inline. Memoized: a button whose props
 * did not change is not rendered again with its parent.
 */
const ButtonBase = forwardRef<HTMLButtonElement | null, ButtonProps>(
  (
    {
      children,
      fullWidth = false,
      variant = 'primary',
      component = 'button',
      type = 'button',
      size = 'small',
      corner = 'brick',
      startIcon = null,
      endIcon = null,
      iconSize: iconSizeProp,
      iconFill: iconFillProp,
      disabled = false,
      skeleton = false,
      color,
      to,
      disableHoverColor = false,
      ...props
    },
    ref,
  ) => {
    const theme = useTheme();

    const childrenArray: React.ReactNode[] = React.Children.toArray(children);
    const isIconButton: boolean = React.isValidElement(childrenArray[0])
      ? isIconComponent(childrenArray[0].type)
      : false;

    let iconSize: number;
    if (typeof iconSizeProp === 'number') {
      iconSize = iconSizeProp;
    } else {
      switch (size) {
        case 'md':
          iconSize = 20;
          break;
        default:
          iconSize = 18;
          break;
      }
    }

    const iconFill = useMemo<string | undefined>(() => {
      if (
        typeof iconFillProp === 'string' ||
        variant === 'text' ||
        variant === 'help'
      ) {
        return iconFillProp;
      }
      if (disabled) {
        return theme.colors.grayScale.gray1;
      }

      switch (variant) {
        case 'primary':
          if (theme.scheme === 'custom') {
            if (isBrightColor(theme.colors.accent.primary)) {
              return isBrightColor(theme.colors.custom.interface.text)
                ? theme.tokens.textOnBright
                : theme.colors.custom.interface.text;
            }

            return isBrightColor(theme.colors.custom.interface.text)
              ? theme.colors.custom.interface.text
              : theme.default.colors.base.white;
          }

          return theme.bright
            ? theme.tokens.textOnBright
            : theme.default.colors.base.white;
        default:
          return theme.colors.base.white;
      }
    }, [iconFillProp, variant, disabled, theme]);

    const skeletonColors = useMemo<[string]>(
      () => [theme.colors.base.white],
      [theme.colors.base.white],
    );

    const { handleTooltipMouseEnter, handleTooltipMouseLeave } = useTooltip();
    const isNativeButton = component === 'button';

    const { onMouseEnter, onMouseLeave } = props;
    const handleMouseEnter = useCallback<
      React.MouseEventHandler<HTMLButtonElement>
    >(
      (event) => {
        onMouseEnter?.(event);
        handleTooltipMouseEnter(event);
      },
      [onMouseEnter, handleTooltipMouseEnter],
    );
    const handleMouseLeave = useCallback<
      React.MouseEventHandler<HTMLButtonElement>
    >(
      (event) => {
        onMouseLeave?.(event);
        handleTooltipMouseLeave(event);
      },
      [onMouseLeave, handleTooltipMouseLeave],
    );
    // `disabled` does nothing on a/span/label, so block clicks (and link
    // navigation or label activation) by hand.
    const handleDisabledClick = useCallback<
      React.MouseEventHandler<HTMLButtonElement>
    >((event) => {
      event.preventDefault();
    }, []);

    // `props` is the rest of this render's props: a new object.
    const elementProps: typeof props & StyledComponentProps = props;
    delete elementProps.as;
    delete elementProps.forwardedAs;
    delete elementProps.theme;
    const { className, style } = elementProps;
    // The custom fill of an icon `text` button with hover colors: the other
    // buttons give it to their icons only.
    const hasCustomIconFill =
      variant === 'text' &&
      isIconButton &&
      !disabled &&
      !disableHoverColor &&
      Boolean(iconFill);
    const classNames = getButtonClassName({
      variant,
      size,
      corner,
      icon: isIconButton,
      fullWidth,
      skeleton,
      disabled,
      disableHoverColor,
      colored: Boolean(color),
      iconFill: hasCustomIconFill,
      light: theme.mode === 'light',
    });
    const Component = component as React.ElementType;

    return (
      <Component
        {...elementProps}
        className={className ? `${classNames} ${className}` : classNames}
        style={
          color || hasCustomIconFill
            ? {
                ...style,
                ...(color && { [buttonProperties.color]: color }),
                ...(hasCustomIconFill && {
                  [buttonProperties.iconFill]: iconFill,
                }),
              }
            : style
        }
        disabled={disabled}
        type={type}
        {...(isNativeButton && {
          type,
          disabled,
        })}
        {...(!isNativeButton &&
          disabled && {
            'aria-disabled': true,
            onClick: handleDisabledClick,
          })}
        {...(to && { to })}
        {...(component === 'a' && { href: props.href })}
        {...(component === 'label' && { htmlFor: props.htmlFor })}
        ref={ref}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {/* One provider for the icons and the content: the skeleton
            does not read it */}
        <IconProvider
          size={iconSize}
          fill={iconFill}
        >
          {startIcon || null}
          {!skeleton && variant === 'help' && <InfoIcon />}
          {!skeleton &&
            variant !== 'help' &&
            (typeof children === 'string' ? (
              <span className={getButtonTextClassName(variant, size, disabled)}>
                {children}
              </span>
            ) : (
              children
            ))}
          {skeleton && (
            <Skeleton
              width={70}
              height={17.5}
              colors={skeletonColors}
              opacity={skeletonOpacity}
            />
          )}
          {endIcon || null}
        </IconProvider>
      </Component>
    );
  },
);

export const Button = memo(ButtonBase);

export * from './types';
export * from './styled';
