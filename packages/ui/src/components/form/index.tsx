import React from 'react';
// The CSS of Typography first: `.text` overrides its color and margin at
// the same specificity. Its module, not the component: a bundler keeps a
// bare import only of a file with side effects, and the package marks the
// compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import { Typography, TypographyProps } from '@/ui/components/typography';
import classes from './styles.module.scss';

// Form, FormText and FormButtons were styled components; they render plain
// elements with the classes of `styles.module.scss` now. `as` picks the
// element, as it did.

const joinClassNames = (own: string, className?: string): string =>
  className ? `${own} ${className}` : own;

export interface FormProps extends React.ComponentPropsWithRef<'form'> {
  as?: React.ElementType;
}

/** A column of fields, text and buttons. */
export const Form = ({
  as: Component = 'form',
  className,
  ...props
}: FormProps) => (
  <Component
    {...props}
    className={joinClassNames(classes.root, className)}
  />
);

export interface FormTextProps extends TypographyProps {
  ref?: React.Ref<HTMLSpanElement>;
}

/**
 * A paragraph of a form: always a `p` in `body-m-medium` (like the `attrs`
 * of the styled component, `variant` and `component` don't change it).
 */
export const FormText = ({ className, ...props }: FormTextProps) => (
  <Typography
    {...props}
    variant="body-m-medium"
    component="p"
    className={joinClassNames(classes.text, className)}
  />
);

export interface FormButtonsProps extends React.ComponentPropsWithRef<'div'> {
  as?: React.ElementType;
}

/** A row of the form's buttons. */
export const FormButtons = ({
  as: Component = 'div',
  className,
  ...props
}: FormButtonsProps) => (
  <Component
    {...props}
    className={joinClassNames(classes.buttons, className)}
  />
);
