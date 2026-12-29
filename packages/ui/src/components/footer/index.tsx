import React from 'react';
import { Container } from '../container';
import { footerClasses, footerMainColumnClassName } from './class-names';

export interface FooterProps extends React.PropsWithChildren {
  id?: string;
  logo?: React.ReactNode;
  nav?: React.ReactNode;
}

// What a styled() wrapper passes on besides the footer props: with
// `forwardedAs` it picks the element as `as`, like it did when Footer
// rendered a styled component. `theme` and `forwardedAs` never reached the
// DOM.
type FooterElementProps = React.HTMLAttributes<HTMLElement> & {
  as?: React.ElementType;
  forwardedAs?: unknown;
  theme?: unknown;
};

export const Footer: React.FC<
  FooterProps & React.HTMLAttributes<HTMLElement>
> = ({ id, logo, nav, children, className, ...rest }) => {
  const { as: Component = 'footer', ...elementProps }: FooterElementProps =
    rest;
  delete elementProps.forwardedAs;
  delete elementProps.theme;

  return (
    <Component
      {...elementProps}
      className={
        className ? `${footerClasses.root} ${className}` : footerClasses.root
      }
      id={id}
    >
      <Container className={footerClasses.container}>
        <div className={footerMainColumnClassName}>
          {logo}
          {nav}
        </div>
        {children}
      </Container>
    </Component>
  );
};

export * from './mobile';
export * from './styled';
