import React from 'react';
import { Container } from '../container';
import { footerClasses, footerMainColumnClassName } from './class-names';

export interface FooterProps extends React.PropsWithChildren {
  id?: string;
  logo?: React.ReactNode;
  nav?: React.ReactNode;
}

// `as` changes the element; it isn't in the public props.
type FooterElementProps = React.HTMLAttributes<HTMLElement> & {
  as?: React.ElementType;
};

export const Footer: React.FC<
  FooterProps & React.HTMLAttributes<HTMLElement>
> = ({ id, logo, nav, children, className, ...rest }) => {
  const { as: Component = 'footer', ...elementProps }: FooterElementProps =
    rest;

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
export * from './parts';
