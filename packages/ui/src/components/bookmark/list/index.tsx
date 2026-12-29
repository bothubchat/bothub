import React from 'react';
import { Scrollbar } from '@/ui/components/scrollbar';
import { bookmarksClasses as classes } from './class-names';
import { bookmarksScrollShadows } from './shadows';

export interface BookmarksProps extends React.PropsWithChildren {
  className?: string;
  add?: React.ReactNode;
  'aria-label'?: string;
}

/** The bookmark bar. Styled with an SCSS module. */
export const Bookmarks: React.FC<BookmarksProps> = ({
  className,
  add,
  children,
  'aria-label': ariaLabel,
}) => (
  <div className={className ? `${classes.root} ${className}` : classes.root}>
    <div className={classes.content}>
      {React.Children.toArray(children).length !== 0 && (
        <div className={classes.list}>
          <Scrollbar
            className={classes.scrollbar}
            variant="secondary"
            size={6}
            isHorizontalScrollbar
            scrollShadows={bookmarksScrollShadows}
          >
            <div
              className={classes['list-content']}
              aria-label={ariaLabel}
            >
              {children}
            </div>
          </Scrollbar>
        </div>
      )}
      {add}
    </div>
  </div>
);

export * from './styled';
