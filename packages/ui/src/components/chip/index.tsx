import React from 'react';
import { Button } from '@/ui/components/button';
import { Tooltip, TooltipConsumer } from '@/ui/components/tooltip';
import { Typography } from '@/ui/components/typography';
import { CloseIcon } from '@/ui/icons/close';
import { isServerReact } from '@/ui/utils/server-context';
import { ChipVariant } from './types';
import { chipClasses, getChipClassName } from './class-names';

/** A longer text is cut and shown in full in a tooltip. */
const maxLength = 36;

export type ChipDeleteEventHandler = React.MouseEventHandler<HTMLButtonElement>;

export interface ChipProps extends React.ComponentProps<'div'> {
  variant?: ChipVariant;
  start?: React.ReactNode;
  image?: React.ReactNode;
  isImage?: boolean;
  onDelete?: ChipDeleteEventHandler;
  handleImageClick?: () => void;
  deleteAriaLabel?: string;
}

export const Chip: React.FC<ChipProps> = ({
  variant = 'default',
  start,
  image,
  children,
  isImage,
  onDelete,
  handleImageClick,
  deleteAriaLabel,
  className,
  ...props
}) => {
  // `as` changes the element; it isn't in the public props.
  const { as: Component = 'div', ...elementProps } = props as typeof props & {
    as?: React.ElementType;
  };
  const classNames = getChipClassName(variant);

  return (
    <Component
      {...elementProps}
      className={className ? `${classNames} ${className}` : classNames}
    >
      <div
        {...(isImage && { style: { cursor: 'pointer' } })}
        {...(handleImageClick && {
          role: 'button',
          tabIndex: 0,
          onKeyDown: (event: React.KeyboardEvent<HTMLDivElement>) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              handleImageClick();
            }
          },
        })}
        onClick={handleImageClick}
        className={getChipClassName(variant, true)}
      >
        {start}
        {image}
        {typeof children === 'string' && isServerReact && (
          <Typography
            variant="body-s-medium"
            className={chipClasses.text}
            title={children.length > maxLength ? children : undefined}
          >
            {children.slice(0, maxLength)}
            {children.length > maxLength && '...'}
          </Typography>
        )}
        {typeof children === 'string' && !isServerReact && (
          <Tooltip
            label={children}
            placement="top-left"
            disabled={children.length <= maxLength}
          >
            <TooltipConsumer>
              {({ handleTooltipMouseEnter, handleTooltipMouseLeave }) => (
                <Typography
                  variant="body-s-medium"
                  className={chipClasses.text}
                  onMouseEnter={handleTooltipMouseEnter}
                  onMouseLeave={handleTooltipMouseLeave}
                >
                  {children.slice(0, maxLength)}
                  {children.length > maxLength && '...'}
                </Typography>
              )}
            </TooltipConsumer>
          </Tooltip>
        )}
      </div>

      {typeof children !== 'string' && children}
      {onDelete && (
        <Button
          variant="text"
          iconSize={12}
          aria-label={deleteAriaLabel}
          onClick={(e) => {
            e.stopPropagation();
            onDelete(e);
          }}
        >
          <CloseIcon />
        </Button>
      )}
    </Component>
  );
};

export * from './types';
