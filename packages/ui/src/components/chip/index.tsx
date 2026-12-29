import React from 'react';
import { Button } from '@/ui/components/button';
import { Tooltip, TooltipConsumer } from '@/ui/components/tooltip';
import { Typography } from '@/ui/components/typography';
import { CloseIcon } from '@/ui/icons/close';
import { ChipVariant } from './types';
import { chipClasses, getChipClassName } from './class-names';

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

type StyledComponentProps = { as?: React.ElementType; theme?: unknown };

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
  // A styled() wrapper with `forwardedAs` picks the element, as it did when
  // Chip rendered a styled component; `theme` doesn't reach the DOM.
  const { as: Component = 'div', ...elementProps } = props as typeof props &
    StyledComponentProps;
  delete elementProps.theme;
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
        {typeof children === 'string' && (
          <Tooltip
            label={children}
            placement="top-left"
            disabled={children.length <= 36}
          >
            <TooltipConsumer>
              {({ handleTooltipMouseEnter, handleTooltipMouseLeave }) => (
                <Typography
                  variant="body-s-medium"
                  className={chipClasses.text}
                  onMouseEnter={handleTooltipMouseEnter}
                  onMouseLeave={handleTooltipMouseLeave}
                >
                  {children.slice(0, 36)}
                  {children.length > 36 && '...'}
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
export * from './styled';
