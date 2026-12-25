/**
 * The collapsed sidebar marks its box with this attribute. Its rows take the
 * collapsed look from CSS, so collapsing doesn't re-render or remount them.
 */
export const SIDEBAR_COLLAPSED_ATTRIBUTE = 'data-sidebar-collapsed';

/**
 * The selector of a collapsed sidebar. The SCSS modules of the rows write it
 * out: `[data-sidebar-collapsed] & { ... }`.
 */
export const inCollapsedSidebar = `[${SIDEBAR_COLLAPSED_ATTRIBUTE}]`;

export const isInCollapsedSidebar = (element: Element): boolean =>
  element.closest(inCollapsedSidebar) !== null;
