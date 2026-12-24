import React from 'react';
import {
  Scrollbar,
  ScrollbarShadow,
  ScrollbarShadowsProps,
} from '@/ui/components/scrollbar';
import classes from './styles.module.scss';

export interface TabsProps extends React.PropsWithChildren {
  className?: string;
}

// One object for every list, so that the Scrollbar context doesn't change
// when Tabs rerenders. The color is set by the CSS of the mobile list.
const scrollShadows: ScrollbarShadowsProps = {
  color: 'var(--bothub-tab-list-shadow-color)',
  left: <ScrollbarShadow side="left" />,
  right: <ScrollbarShadow side="right" />,
};

/**
 * A group of tabs: they wrap on a desktop, on a phone they scroll in a row.
 * Styled with an SCSS module.
 */
export const Tabs: React.FC<TabsProps> = ({ className, children }) => (
  <div className={className ? `${classes.root} ${className}` : classes.root}>
    <div className={classes.desktop}>{children}</div>
    <div className={classes.mobile}>
      <Scrollbar
        variant="secondary"
        scrollShadows={scrollShadows}
      >
        <div className={classes.content}>{children}</div>
      </Scrollbar>
    </div>
  </div>
);
