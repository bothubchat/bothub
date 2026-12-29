import React, { useState } from 'react';
import botAvatar from './assets/bot-avatar.png';
import { AvatarVariant } from './types';
import { IconProvider } from '../icon';
import { Skeleton } from '@/ui/components/skeleton';
import { UserProfileIcon } from '@/ui/icons/user-profile';
import { scaleValue } from '@/ui/styles/scale/static';
import classes from './styles.module.scss';

/**
 * Attributes of the image itself (`loading`, `decoding`, `fetchPriority`,
 * `crossOrigin`, `referrerPolicy`, `srcSet`, `sizes`) go to the `<img>`, the
 * rest to the wrapper. `onLoad` and `onError` of the image reach the wrapper
 * as before (React dispatches them to its ancestors too).
 */
export interface AvatarProps extends React.ComponentProps<'img'> {
  variant?: AvatarVariant;
  size?: number;
}

/** The custom property Avatar sets inline for its size (`styles.module.scss`). */
const sizeProperty = '--bothub-avatar-size';

const sizeClassNames = classes as Readonly<Record<string, string | undefined>>;

const AvatarSkeleton = () => (
  <Skeleton
    variant="circular"
    width={40}
    height={40}
  />
);

export const Avatar: React.FC<AvatarProps> = ({
  className,
  style,
  variant = 'user',
  size = 40,
  src,
  children,
  alt,
  loading,
  decoding,
  fetchPriority,
  crossOrigin,
  referrerPolicy,
  srcSet,
  sizes,
  // A styled() wrapper with `forwardedAs` picks the element, as it did when
  // Avatar rendered a styled component.
  as: Component = 'span',
  ...props
}: AvatarProps & { as?: React.ElementType }) => {
  const isChildren = React.isValidElement(children);
  const isSkeleton =
    isChildren && (children.type as React.FC).displayName === 'Skeleton';

  switch (variant) {
    case 'bot':
      src = botAvatar;
      break;
  }

  // A broken image falls back to the placeholder, like a missing src.
  const [failedSrc, setFailedSrc] = useState<string>();
  const isImageAvailable = !!src && failedSrc !== src;

  const sizeClassName = sizeClassNames[`size-${size}`];
  const rootClassName = [
    classes.root,
    !isChildren && classes.rounded,
    sizeClassName,
    className,
  ]
    .filter(Boolean)
    .join(' ');
  const rootProps = {
    ...props,
    className: rootClassName,
    // A common size is a class, others are set inline, scaled like the px
    // the styled component interpolated.
    style: {
      ...(sizeClassName === undefined && {
        [sizeProperty]: scaleValue('width', `${size}px`),
      }),
      ...style,
    } as React.CSSProperties,
    'aria-label': alt,
  };

  return isImageAvailable ? (
    <Component {...rootProps}>
      {!isSkeleton && !isChildren && (
        <img
          className={classes.image}
          src={src}
          srcSet={srcSet}
          sizes={sizes}
          width={size}
          height={size}
          alt={alt ?? ''}
          loading={loading}
          decoding={decoding}
          fetchPriority={fetchPriority}
          crossOrigin={crossOrigin}
          referrerPolicy={referrerPolicy}
          onError={() => setFailedSrc(src)}
        />
      )}
      {isChildren && !isSkeleton && (
        <IconProvider size={size}>{children}</IconProvider>
      )}
      {isSkeleton && <AvatarSkeleton />}
    </Component>
  ) : (
    <Component {...rootProps}>
      <div className={classes.background}>
        {!isSkeleton && !isChildren && (
          <IconProvider size={size / 2}>
            <UserProfileIcon />
          </IconProvider>
        )}
        {isChildren && !isSkeleton && (
          <IconProvider size={size}>{children}</IconProvider>
        )}
        {isSkeleton && <AvatarSkeleton />}
      </div>
    </Component>
  );
};

export * from './types';
