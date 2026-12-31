import React, { useCallback } from 'react';
import { IconProvider } from '@/ui/components/icon';
import { useTooltip } from '@/ui/components/tooltip/context';
import { clientHandlers } from '@/ui/utils/server-context';
import { Typography } from '@/ui/components/typography';
import { LoaderCircularIcon } from '@/ui/icons/loader-circular';
import { BadgeProgressColor } from './types';
import {
  badgeProgressClasses as classes,
  getBadgeProgressClassName,
  getBadgeProgressLineClassName,
  getBadgeProgressLoaderColor,
} from './class-names';

export interface BadgeProgressProps extends React.ComponentProps<'div'> {
  className?: string;
  value?: number;
  min?: number;
  max?: number;
  color?: BadgeProgressColor;
}

export const BadgeProgress: React.FC<BadgeProgressProps> = ({
  className,
  value = null,
  min = 0,
  max = 100,
  color = 'primary',
  children,
  ...props
}) => {
  const range: number = max - min;
  let percent: number | null;

  if (value !== null) {
    percent = ((value - min) / range) * 100;
  } else {
    percent = null;
  }

  const { handleTooltipMouseEnter, handleTooltipMouseLeave } = useTooltip();

  const { onMouseEnter, onMouseLeave } = props;
  const handleMouseEnter = useCallback<React.MouseEventHandler<HTMLDivElement>>(
    (event) => {
      onMouseEnter?.(event);
      handleTooltipMouseEnter(event);
    },
    [onMouseEnter, handleTooltipMouseEnter],
  );
  const handleMouseLeave = useCallback<React.MouseEventHandler<HTMLDivElement>>(
    (event) => {
      onMouseLeave?.(event);
      handleTooltipMouseLeave(event);
    },
    [onMouseLeave, handleTooltipMouseLeave],
  );

  // `as` changes the element; it isn't in the public props.
  const { as: Component = 'div', ...elementProps } = props as typeof props & {
    as?: React.ElementType;
  };
  const classNames = getBadgeProgressClassName(color);

  return (
    <Component
      {...elementProps}
      className={className ? `${classNames} ${className}` : classNames}
      {...clientHandlers({
        onMouseEnter: handleMouseEnter,
        onMouseLeave: handleMouseLeave,
      })}
    >
      <div className={classes.background}>
        <div className={getBadgeProgressLineClassName(color)}>
          {percent !== null && (
            <div
              className={classes['line-filled']}
              style={{
                width: `${percent}%`,
              }}
            />
          )}
        </div>
      </div>
      <div className={classes.content}>
        <IconProvider fill={getBadgeProgressLoaderColor(color)}>
          <LoaderCircularIcon size={16} />
        </IconProvider>
        {typeof children === 'string' && (
          <Typography
            variant="body-s-regular"
            className={classes.text}
          >
            {children}
          </Typography>
        )}
        {typeof children !== 'string' && children}
      </div>
    </Component>
  );
};

export * from './types';
export * from './parts';
