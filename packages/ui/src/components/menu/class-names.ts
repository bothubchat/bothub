// The CSS of Scrollbar first: the scrollbar class goes on the scrolling
// element of a Scrollbar and overrides its `width` at the same specificity.
// Its module, not the component: a bundler keeps a bare import only of a
// file with side effects, and the package marks the compiled SCSS
// (`*.scss.js`) so.
import '@/ui/components/scrollbar/styles.module.scss';
import classes from './styles.module.scss';
import type { MenuPosition } from './types';

export { classes as menuClasses };

const positionClassNames: Record<MenuPosition, string | undefined> = {
  left: undefined,
  right: classes['content-right'],
  center: classes['content-center'],
};

export interface MenuContentState {
  visible: boolean;
  position: MenuPosition;
  disablePortal: boolean;
}

/** The classes of the content, as MenuContent rendered it. */
export const getMenuContentClassName = ({
  visible,
  position,
  disablePortal,
}: MenuContentState): string =>
  [
    classes.content,
    disablePortal && classes['content-absolute'],
    visible && classes['content-visible'],
    positionClassNames[position],
  ]
    .filter(Boolean)
    .join(' ');
