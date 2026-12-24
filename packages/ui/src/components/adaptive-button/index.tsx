import React from 'react';
// Button and Tooltip before the module: their CSS, and the CSS it depends
// on, comes first, and the classes below override their padding and display
// at the same specificity. Not bare imports of their modules: the tooltip
// module would then come before the Image CSS it overrides.
import {
  Button,
  ButtonProps,
  ButtonSize,
  ButtonVariant,
} from '@/ui/components/button';
import { Tooltip, TooltipProps } from '@/ui/components/tooltip';
import classes from './styles.module.scss';

export type AdaptiveButtonProps = ButtonProps & {
  tooltip?: TooltipProps;
};

const getPaddingClassName = (
  variant: ButtonVariant,
  size: ButtonSize,
): string | undefined => {
  switch (variant) {
    case 'primary':
    case 'primary-transparent':
    case 'secondary':
      return size === 'md' ? classes['icon-md'] : classes['icon-small'];
    case 'text':
    case 'help':
      return classes.flat;
  }

  return undefined;
};

/**
 * A button that shows only its icons on mobile, with its label in a tooltip
 * there.
 */
export const AdaptiveButton: React.FC<AdaptiveButtonProps> = ({
  variant = 'primary',
  size = 'small',
  tooltip,
  className,
  children,
  ...props
}) => {
  const buttonClassName = [
    classes.root,
    getPaddingClassName(variant, size),
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Tooltip
      label={children}
      {...tooltip}
      className={
        tooltip?.className
          ? `${classes.tooltip} ${tooltip.className}`
          : classes.tooltip
      }
    >
      <Button
        variant={variant}
        size={size}
        {...props}
        className={buttonClassName}
      >
        {children}
      </Button>
    </Tooltip>
  );
};
