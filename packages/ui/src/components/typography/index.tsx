import React, { forwardRef, ForwardRefRenderFunction } from 'react';
import classes from './styles.module.scss';
import type {
  TypographyAlign,
  TypographyComponent,
  TypographyVariant,
} from './types';

export interface TypographyProps
  extends React.ComponentPropsWithoutRef<'span'> {
  variant?: TypographyVariant;
  component?: TypographyComponent;
  align?: TypographyAlign;
  fullWidth?: boolean;
  href?: React.ComponentProps<'a'>['href'];
  target?: React.ComponentProps<'a'>['target'];
}

/**
 * Every Typography element has this class (`bh-typography`): a selector for
 * Typography.
 */
export const typographyClassName = classes.root;

const getClassName = (
  variant: TypographyVariant,
  align: TypographyAlign,
  fullWidth: boolean,
): string =>
  [
    classes.root,
    classes[align] ?? classes.left,
    fullWidth && classes['full-width'],
    classes[variant],
  ]
    .filter(Boolean)
    .join(' ');

const TypographyComponentWithRef: ForwardRefRenderFunction<
  HTMLSpanElement,
  TypographyProps
> = (
  {
    variant = 'body-m-medium',
    component = 'span',
    align = 'left',
    fullWidth = false,
    className,
    ...props
  },
  ref,
) => {
  const Component = component as React.ElementType;
  const classNames = getClassName(variant, align, fullWidth);

  return (
    <Component
      {...props}
      ref={ref}
      className={className ? `${classNames} ${className}` : classNames}
    />
  );
};

/**
 * Text in one of the design system's styles. Styled with an SCSS module:
 * the classes come with the package CSS, so it renders in React Server
 * Components too.
 */
export const Typography = forwardRef(TypographyComponentWithRef);

export * from './types';
