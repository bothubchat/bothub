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

/**
 * Gives `value` to every icon in the JSX: in the children of its elements at
 * any depth, up to an IconProvider inside, whose value replaces this one as
 * in a context. What a component renders by itself isn't there. An element
 * without icons in it stays the same.
 */
const withServerContext = (
  node: React.ReactNode,
  value: IconContextValue,
): React.ReactNode => {
  if (Array.isArray(node)) {
    const nodes = node.map((child) => withServerContext(child, value));

    return nodes.some((child, index) => child !== node[index]) ? nodes : node;
  }
  if (
    !React.isValidElement<React.PropsWithChildren<IconServerContextProps>>(node)
  ) {
    return node;
  }
  if (isIconComponent(node.type)) {
    return React.cloneElement(node, { iconContext: value });
  }
  // eslint-disable-next-line @typescript-eslint/no-use-before-define
  if (node.type === IconProvider) {
    return node;
  }

  const { children } = node.props;
  const nextChildren = withServerContext(children, value);
  if (nextChildren === children) {
    return node;
  }

  // Several children as they were written: React doesn't ask them for keys.
  return Array.isArray(nextChildren) && nextChildren.length > 1
    ? React.cloneElement(node, undefined, ...nextChildren)
    : React.cloneElement(node, { children: nextChildren });
};

/**
 * The size and the colors of the icons inside. In a server component of those
 * in its JSX, not of the ones another component renders by itself.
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

  if (isServerReact) {
    // The fragment keeps several children apart from a list, as written.
    // eslint-disable-next-line react/jsx-no-useless-fragment
    return withServerContext(<>{children}</>, value);
  }

  return <IconContext.Provider value={value}>{children}</IconContext.Provider>;
};

export interface IconConsumerProps {
  children: (value?: IconContextValue) => React.ReactNode;
}

export const IconConsumer: React.FC<IconConsumerProps> = ({ children }) => (
  <IconContext.Consumer>{children}</IconContext.Consumer>
);

export const useIconOrNull = () => useSharedContext(IconContext) ?? null;
