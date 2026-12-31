import React, { useMemo } from 'react';
import {
  createSharedContext,
  isServerReact,
  useSharedContext,
} from '@/ui/utils/server-context';
import { isIconComponent } from './component';

export interface IconContextValue {
  size?: number;
  fill?: string;
  stroke?: string;
}

export const IconContext = createSharedContext<IconContextValue | undefined>(
  undefined,
);

export type IconProviderProps = IconContextValue & React.PropsWithChildren;

/**
 * The value of an IconProvider as a prop of an icon, for a server component,
 * where a context doesn't exist. Not in the public props.
 */
export interface IconServerContextProps {
  iconContext?: IconContextValue;
}

/** Gives `value` to the icons right among the children. */
const withServerContext = (
  children: React.ReactNode,
  value: IconContextValue,
): React.ReactNode =>
  React.Children.map(children, (child) =>
    React.isValidElement<IconServerContextProps>(child) &&
    isIconComponent(child.type)
      ? React.cloneElement(child, { iconContext: value })
      : child,
  );

/**
 * The size and the colors of the icons inside. In a server component only of
 * those that are its children themselves.
 */
export const IconProvider: React.FC<IconProviderProps> = ({
  children,
  size,
  fill,
  stroke,
}) => {
  const value = useMemo<IconContextValue>(
    () => ({ size, fill, stroke }),
    [size, fill, stroke],
  );

  return (
    <IconContext.Provider value={value}>
      {isServerReact ? withServerContext(children, value) : children}
    </IconContext.Provider>
  );
};

export interface IconConsumerProps {
  children: (value?: IconContextValue) => React.ReactNode;
}

export const IconConsumer: React.FC<IconConsumerProps> = ({ children }) => (
  <IconContext.Consumer>{children}</IconContext.Consumer>
);

export const useIconOrNull = () => useSharedContext(IconContext) ?? null;
