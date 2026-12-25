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

type StyledComponentProps = { as?: unknown; theme?: unknown };

/**
 * Every Typography element has this class: a selector for Typography inside
 * a styled component (`& .${typographyClassName}`), the replacement of the
 * `${TypographyStyled}` component selector.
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
  const elementProps: typeof props & StyledComponentProps = { ...props };
  // A styled() wrapper passes `forwardedAs` on as `as`: Typography renders
  // `component`, so it is dropped like before instead of reaching the DOM.
  delete elementProps.as;
  delete elementProps.theme;
  const Component = component as React.ElementType;
  const classNames = getClassName(variant, align, fullWidth);

  return (
    <Component
      {...elementProps}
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

// `getTypographyStyles` (a styled-components mixin) is exported from the
// package root, not from here: Typography doesn't load styled-components.
export * from './types';
