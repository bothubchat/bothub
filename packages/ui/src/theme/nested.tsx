import React from 'react';
import {
  createSharedContext,
  useSharedContext,
} from '@/ui/utils/server-context';

/**
 * The style of a nested ThemeProvider's `display: contents` wrapper with
 * every variable that differs from the root's, `null` outside a nested
 * provider.
 */
export const NestedThemeStyleContext =
  createSharedContext<React.CSSProperties | null>(null);

/**
 * The children of a portal (every `createPortal` of the package). A portal
 * renders outside the wrapper of a nested ThemeProvider, under the variables
 * of the root: this repeats them on a wrapper of its own. Outside a nested
 * provider it renders the children only.
 */
export const NestedThemeScope: React.FC<React.PropsWithChildren> = ({
  children,
}) => {
  const style = useSharedContext(NestedThemeStyleContext);

  return style ? (
    <div
      data-bothub-theme=""
      style={style}
    >
      {children}
    </div>
  ) : (
    children
  );
};
