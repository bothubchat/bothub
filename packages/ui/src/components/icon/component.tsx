import React from 'react';
import { type IconProps } from '.';

export type IconComponent = React.FC<IconProps> & {
  bothubType?: 'Icon';
};

export function icon<Component extends React.FC>(
  component: Component,
): IconComponent {
  (component as IconComponent).bothubType = 'Icon';

  return component;
}

// eslint-disable-next-line
export function isIconComponent(component: any): boolean {
  return (
    typeof component === 'function' &&
    // A client component in a server component: it has no other properties.
    component.$$typeof === undefined &&
    component.bothubType === 'Icon'
  );
}
