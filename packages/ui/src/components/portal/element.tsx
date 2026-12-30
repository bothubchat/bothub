import React from 'react';
import classes from './styles.module.scss';

export const portalId = 'bothub_portal';

/**
 * Every PortalElement has this class: Portal renders into the first element
 * with it, else into `#bothub_portal`.
 */
export const portalClassName = classes.root;

export interface PortalElementProps extends React.ComponentPropsWithRef<'div'> {
  /** The element to render. */
  as?: React.ElementType;
}

/**
 * The element Portal renders into. Apps render it once, near the root.
 * Styled with an SCSS module. Its id is always `bothub_portal`.
 */
export const PortalElement = ({
  as: Component = 'div',
  className,
  ...props
}: PortalElementProps) => (
  <Component
    {...props}
    id={portalId}
    className={className ? `${portalClassName} ${className}` : portalClassName}
  />
);
