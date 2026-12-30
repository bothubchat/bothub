import React, { useState, useSyncExternalStore } from 'react';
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
  const isClient = useSyncExternalStore(subscribe, onClient, onServer);
  const [inHead] = useState(isClient);
  const style = <style>{children}</style>;

  return inHead ? createPortal(style, document.head) : style;
};
