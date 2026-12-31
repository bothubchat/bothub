import React from 'react';
import {
  IconContextValue,
  IconServerContextProps,
  useIconOrNull,
} from './context';
import { useTooltip } from '@/ui/components/tooltip/context';
import { isServerReact } from '@/ui/utils/server-context';
import { getIconSize, iconSizeProperty } from './properties';
import classes from './styles.module.scss';

export interface IconProps
  extends Omit<
    React.ComponentProps<'svg'>,
    'ref' | 'onAnimationStart' | 'onDragStart' | 'onDragEnd' | 'onDrag'
  > {
  size?: number;
  fill?: string;
  enableTooltip?: boolean;
  /**
   * Color of the icon's `currentColor` parts when neither `fill` nor an
   * IconProvider sets one.
   */
  defaultColor?: string;
  /**
   * Which IconProvider color the `currentColor` parts take: most icons are
   * filled, outlined ones follow `stroke`.
   */
  colorChannel?: 'fill' | 'stroke';
}

/**
 * Every Icon svg has this class: a selector for icons. An SCSS module that
 * overrides its rules at the same specificity imports
 * `icon/styles.module.scss` first.
 */
export const iconClassName = classes.root;

const sizeClassNames = classes as Readonly<Record<string, string | undefined>>;

/** The class of a common size (`styles.module.scss`), else undefined. */
const getSizeClassName = (size: number): string | undefined =>
  sizeClassNames[`size-${size}`];

// `as` changes the element; it isn't in the public props.
type IconSvgProps = React.ComponentProps<'svg'> & {
  as?: React.ElementType;
};

// Only icons with `enableTooltip` subscribe to the tooltip context, so the
// rest don't rerender when a Tooltip above them does.
const IconWithTooltip: React.FC<IconSvgProps> = ({
  as: Component = 'svg',
  ...props
}) => {
  const { handleTooltipMouseEnter, handleTooltipMouseLeave } = useTooltip();

  return (
    <Component
      {...props}
      onMouseEnter={handleTooltipMouseEnter}
      onMouseLeave={handleTooltipMouseLeave}
    />
  );
};

/**
 * Colors an icon's parts get: a `fill` other than `none` replaces the ones
 * of an IconProvider above. An icon that calls it gives its props too: in a
 * server component they have the value of the provider.
 */
export const useIconColors = (
  fill: string | undefined,
  props?: object,
): IconContextValue | undefined => {
  const context =
    useIconOrNull() ?? (props as IconServerContextProps)?.iconContext;

  return typeof fill === 'string' && fill !== 'none' ? { fill } : context;
};

export const Icon: React.FC<IconProps> = ({
  size: defaultSize = 18,
  fill,
  enableTooltip = false,
  defaultColor,
  colorChannel = 'fill',
  className,
  style,
  as,
  iconContext,
  ...props
}: IconProps & Pick<IconSvgProps, 'as'> & IconServerContextProps) => {
  const size = (useIconOrNull() ?? iconContext)?.size ?? defaultSize;
  // Parts drawn with `currentColor` take it from the svg: a CSS color, unlike
  // the attributes, may also be a CSS variable
  const color =
    useIconColors(fill, { iconContext })?.[colorChannel] ?? defaultColor;
  const sizeClassName = getSizeClassName(size);
  const svgProps: IconSvgProps = {
    ...props,
    width: size,
    height: size,
    ...(fill === 'none' && {
      fill: 'none',
    }),
    className: [classes.root, sizeClassName, className]
      .filter(Boolean)
      .join(' '),
    style: {
      ...(sizeClassName === undefined && {
        [iconSizeProperty]: getIconSize(size),
      }),
      ...style,
      ...(color !== undefined && { color }),
    } as React.CSSProperties,
  };

  if (enableTooltip && !isServerReact) {
    return (
      <IconWithTooltip
        {...svgProps}
        as={as}
      />
    );
  }

  const Component = as ?? 'svg';

  return <Component {...svgProps} />;
};

export * from './context';
export * from './component';
