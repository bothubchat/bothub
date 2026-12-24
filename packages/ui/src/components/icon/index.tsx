import React from 'react';
import { IconContextValue, useIconOrNull } from './context';
import { useTooltip } from '@/ui/components/tooltip/context';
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
 * Every Icon svg has this class: a selector for icons inside a styled
 * component (`& .${iconClassName}`). An SCSS module that overrides its rules
 * at the same specificity imports `icon/styles.module.scss` first.
 */
export const iconClassName = classes.root;

const sizeClassNames = classes as Readonly<Record<string, string | undefined>>;

/** The class of a common size (`styles.module.scss`), else undefined. */
const getSizeClassName = (size: number): string | undefined =>
  sizeClassNames[`size-${size}`];

// A styled() wrapper with `forwardedAs` picks the element, as it did when
// Icon rendered a styled component.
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
 * of an IconProvider above, as it always did.
 */
export const useIconColors = (
  fill: string | undefined,
): IconContextValue | undefined => {
  const context = useIconOrNull() ?? undefined;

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
  ...props
}: IconProps & Pick<IconSvgProps, 'as'>) => {
  const size = useIconOrNull()?.size ?? defaultSize;
  // Parts drawn with `currentColor` take it from the svg: a CSS color, unlike
  // the attributes, may also be a CSS variable
  const color = useIconColors(fill)?.[colorChannel] ?? defaultColor;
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

  if (enableTooltip) {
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
export * from './styled';
