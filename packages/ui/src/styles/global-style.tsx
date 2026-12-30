import React, { useContext, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';

const subscribe = () => () => {};
const onClient = () => true;
const onServer = () => false;

/** `''` without declarations. */
export const toRule = (
  selector: string,
  declarations: Record<string, string>,
): string => {
  const entries = Object.entries(declarations);

  return entries.length
    ? `${selector} { ${entries.map(([name, value]) => `${name}: ${value};`).join(' ')} }`
    : '';
};

const InHeadContext = React.createContext<boolean | null>(null);

/** Whether a style goes to the head: the same for the whole tree. */
const useInHead = (): boolean => {
  const inherited = useContext(InHeadContext);
  const isClient = useSyncExternalStore(subscribe, onClient, onServer);
  const [inHead] = useState(isClient);

  return inherited ?? inHead;
};

/**
 * One place for the styles of a tree (the root ThemeProvider). In a tree from
 * server HTML a style that mounts later stays in place too: in the head it
 * would come before the ones it has to override.
 */
export const GlobalStyleScope: React.FC<React.PropsWithChildren> = ({
  children,
}) => (
  <InHeadContext.Provider value={useInHead()}>
    {children}
  </InHeadContext.Provider>
);

export interface GlobalStyleProps {
  children: string;
}

/**
 * CSS of the whole page that depends on props: theme variables, the scale.
 * On the client a `<style>` at the end of `<head>`. In server HTML it is
 * where the component renders, so that the page has its colors before the
 * scripts load, and it stays there once React has hydrated it.
 */
export const GlobalStyle: React.FC<GlobalStyleProps> = ({ children }) => {
  const style = <style>{children}</style>;

  return useInHead() ? createPortal(style, document.head) : style;
};
