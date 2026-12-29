import { useLayoutEffect } from 'react';

/**
 * The attribute of `body` while a header menu is open: a rule of the module
 * keeps the page from scrolling under it. Not `body:has(.open)`: the apps
 * support browsers without `:has()` (Chrome 87, Safari 14). Not a class: the
 * body's `className` belongs to the app.
 */
export const headerMenuOpenAttribute = 'data-bothub-header-menu-open';

// Headers with an open menu: the body stays locked until the last one closes.
let openMenus = 0;

export const useBodyLock = (isLocked: boolean) => {
  useLayoutEffect(() => {
    if (!isLocked) {
      return undefined;
    }

    openMenus += 1;
    document.body.setAttribute(headerMenuOpenAttribute, '');

    return () => {
      openMenus -= 1;
      if (openMenus === 0) {
        document.body.removeAttribute(headerMenuOpenAttribute);
      }
    };
  }, [isLocked]);
};
