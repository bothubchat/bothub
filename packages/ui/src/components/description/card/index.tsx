import React, { useCallback } from 'react';
import { Typography } from '@/ui/components/typography';
import { LinksIcon } from '@/ui/icons/links';
import { TDescriptionCard, DescriptionCardVariant } from './types';
import {
  descriptionCardClasses as classes,
  getDescriptionCardBackgroundClassName,
  getDescriptionCardBackgroundWrapperClassName,
  getDescriptionCardBorderWrapperClassName,
  getDescriptionCardClassName,
  getDescriptionCardContentClassName,
} from './class-names';

export interface DescriptionCardProps
  extends Omit<React.ComponentPropsWithRef<'div'>, 'title'> {
  icon?: React.ReactNode;
  title?: React.ReactNode | string;
  text?: React.ReactNode | string;
  variant?: DescriptionCardVariant;
  descriptionCardType?: TDescriptionCard;
  children?: React.ReactNode;
  /** @deprecated Has no effect: use `descriptionCardType`. */
  $descriptionCardType?: TDescriptionCard;
}

// What a styled() wrapper may pass on besides the card props: with
// `forwardedAs` it picks the element as `as`, like it did when the card was a
// styled component. `theme` and `forwardedAs` never reached the DOM.
type StyledComponentProps = {
  as?: React.ElementType;
  forwardedAs?: unknown;
  theme?: unknown;
};

const HOVER_X = '--description-card-hover-x';
const HOVER_Y = '--description-card-hover-y';

/**
 * A card with a title, a text and children, lit around the pointer (but the
 * `tertiary` variant). Styled with an SCSS module.
 */
export const DescriptionCard: React.FC<DescriptionCardProps> = ({
  icon = <LinksIcon />,
  title,
  descriptionCardType,
  text,
  children,
  variant = 'main',
  className,
  ...props
}) => {
  // The pointer position goes to CSS variables instead of state, so moving
  // the mouse does not rerender the card.
  const { onMouseMove, onMouseLeave } = props;
  const handleMouseMove = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      const card = event.currentTarget;
      const { left, top } = card.getBoundingClientRect();

      card.style.setProperty(HOVER_X, `${event.clientX - left}px`);
      card.style.setProperty(HOVER_Y, `${event.clientY - top}px`);

      onMouseMove?.(event);
    },
    [onMouseMove],
  );
  const handleMouseLeave = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      event.currentTarget.style.removeProperty(HOVER_X);
      event.currentTarget.style.removeProperty(HOVER_Y);

      onMouseLeave?.(event);
    },
    [onMouseLeave],
  );

  const {
    as: Component = 'div',
    ...elementProps
  }: typeof props & StyledComponentProps = props;
  delete elementProps.forwardedAs;
  delete elementProps.theme;
  delete elementProps.$descriptionCardType;
  const classNames = getDescriptionCardClassName(variant, descriptionCardType);
  const isTertiary = variant === 'tertiary';

  return (
    <Component
      {...elementProps}
      className={className ? `${classNames} ${className}` : classNames}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div
        className={getDescriptionCardBorderWrapperClassName(
          variant,
          !isTertiary,
        )}
      >
        <div
          className={getDescriptionCardBackgroundWrapperClassName(!isTertiary)}
        >
          {isTertiary && (
            <div className={getDescriptionCardBackgroundClassName(variant)} />
          )}

          <div className={getDescriptionCardContentClassName(variant)}>
            {isTertiary && icon}
            {!isTertiary &&
              (typeof title === 'string' ? (
                <Typography
                  variant="body-xl-semibold"
                  component="h3"
                  className={classes.title}
                >
                  {title}
                </Typography>
              ) : (
                title
              ))}
            {isTertiary &&
              (typeof title === 'string' ? (
                <Typography
                  variant="body-m-semibold"
                  className={classes['tertiary-title']}
                >
                  {title}
                </Typography>
              ) : (
                title
              ))}
            {!isTertiary &&
              (typeof text === 'string' ? (
                <Typography
                  variant="body-m-regular"
                  component="p"
                  className={classes.text}
                >
                  {text}
                </Typography>
              ) : (
                text
              ))}
            {isTertiary &&
              (typeof text === 'string' ? (
                <Typography
                  variant="body-m-regular"
                  component="p"
                  className={classes['tertiary-text']}
                >
                  {text}
                </Typography>
              ) : (
                text
              ))}
            {children}
          </div>
        </div>
      </div>
    </Component>
  );
};

export * from './styled';
export * from './types';
export * from './grid';
