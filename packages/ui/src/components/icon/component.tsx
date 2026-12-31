import React from 'react';
import { type IconProps } from '.';

export type IconComponent = React.FC<IconProps> & {
  bothubType?: 'Icon';
};

/**
 * Marks a component as an icon (`isIconComponent`): a Button with it alone is
 * an icon button, and in a server component it gets the value of an
 * IconProvider in its props, which it has to pass on to the icon it renders.
 * For the icon wrappers of an app too.
 */
export function icon<Component extends React.FC>(
  component: Component,
): IconComponent;
export function icon<Component extends React.ElementType>(
  component: Component,
): Component;
export function icon(component: React.ElementType): React.ElementType {
  (component as IconComponent).bothubType = 'Icon';

  return component;
}

const clientReference = Symbol.for('react.client.reference');

// eslint-disable-next-line
export function isIconComponent(component: any): boolean {
  return (
    // `memo` and `forwardRef` make an object.
    (typeof component === 'function' ||
      (typeof component === 'object' && component !== null)) &&
    // A client component in a server component: it has no other properties.
    component.$$typeof !== clientReference &&
    component.bothubType === 'Icon'
  );
}
