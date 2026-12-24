import React from 'react';
import gridImage from './assets/grid.svg';
import bluePurpleCenterImage from './assets/blue-purple-center.svg';
import bluePurpleBottomLeftImage from './assets/blue-purple-bottom-left.svg';
import { backgroundProperties } from './properties';
import classes from './styles.module.scss';
import { BackgroundVariant } from './types';

export interface BackgroundProps extends React.ComponentProps<'div'> {
  variant?: BackgroundVariant;
  disableRepeat?: boolean;
}

// Rendered by a styled() wrapper with `forwardedAs`, like the styled
// component it replaces.
type BackgroundElementProps = BackgroundProps & { as?: React.ElementType };

const gridValue = `url(${JSON.stringify(gridImage)})`;

/**
 * A decorative layer that fills its positioned parent: the grid pattern or
 * a gradient image. Styled with an SCSS module.
 */
export const Background: React.FC<BackgroundProps> = ({
  variant = 'grid',
  disableRepeat = false,
  ...props
}) => {
  const {
    as: Component = 'div',
    className,
    style,
    ...elementProps
  } = props as BackgroundElementProps;

  // Decorative images: an empty `alt`.
  let imageNode: React.ReactNode;
  switch (variant) {
    case 'blue-purple':
      imageNode = (
        <img
          src={bluePurpleCenterImage}
          alt=""
          width={773}
          height={576}
          className={classes['blue-purple-center']}
        />
      );
      break;
    case 'blue-purple-bottom-left':
      imageNode = (
        <img
          src={bluePurpleBottomLeftImage}
          alt=""
          width={663}
          height={300}
          className={classes['blue-purple-bottom-left']}
        />
      );
      break;
    default:
      imageNode = null;
      break;
  }

  const isGrid = variant === 'grid';
  const classNames = [
    classes.root,
    isGrid && classes.grid,
    isGrid && !disableRepeat && classes.repeat,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Component
      {...elementProps}
      className={classNames}
      style={
        isGrid ? { [backgroundProperties.grid]: gridValue, ...style } : style
      }
    >
      {/* Replaces any `children`, as it always did. */}
      {imageNode}
    </Component>
  );
};

export * from './types';
