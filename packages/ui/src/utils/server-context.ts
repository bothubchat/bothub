import React from 'react';

/**
 * React Server Components: their React has no contexts, state and effects,
 * and an element there can't have event handlers. The parts of the package
 * without state render there too (docs/server-components.md).
 */
export const isServerReact = typeof React.createContext !== 'function';

/**
 * The event handlers a component adds to its element: none in a server
 * component, which can't give a function to the page.
 */
export const clientHandlers = <Handlers extends object>(
  handlers: Handlers,
): Handlers | undefined => (isServerReact ? undefined : handlers);

/** What `createSharedContext` gives a server component: only the default. */
interface ServerContext<Value> {
  defaultValue: Value;
  Provider: React.FC<React.PropsWithChildren>;
  Consumer: React.FC<{ children: (value: Value) => React.ReactNode }>;
}

const createServerContext = <Value>(
  defaultValue: Value,
): ServerContext<Value> => ({
  defaultValue,
  Provider: ({ children }) => children,
  Consumer: ({ children }) => children(defaultValue),
});

/**
 * `React.createContext` for a module that server components import too: there
 * a stand-in that always has the default value.
 */
export const createSharedContext = <Value>(
  defaultValue: Value,
): React.Context<Value> =>
  isServerReact
    ? (createServerContext(defaultValue) as unknown as React.Context<Value>)
    : React.createContext(defaultValue);

/** `React.useContext` for a context of `createSharedContext`. */
export const useSharedContext: <Value>(context: React.Context<Value>) => Value =
  isServerReact
    ? <Value>(context: React.Context<Value>) =>
        (context as unknown as ServerContext<Value>).defaultValue
    : React.useContext;
