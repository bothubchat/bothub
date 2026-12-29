import React, { useMemo } from 'react';
import { Scrollbar, ScrollbarShadowsProps } from '@/ui/components/scrollbar';
import { getTableContentClassName, tableClasses } from './class-names';
import { getTableScrollShadows } from './scroll-shadows';

export interface TableProps extends Omit<React.ComponentProps<'table'>, 'ref'> {
  scrollShadows?: ScrollbarShadowsProps;
  fullWidth?: boolean;
}

// What a styled() wrapper may pass on besides the table props: with
// `forwardedAs` it picks the element as `as`, like it did when Table
// rendered a styled component. `theme` and `forwardedAs` never reached the
// DOM.
type StyledComponentProps = {
  as?: React.ElementType;
  forwardedAs?: unknown;
  theme?: unknown;
};

/**
 * A table that scrolls horizontally, with shadows at the sides that have
 * more to scroll to; its children are TableHead and TableBody. Styled with
 * an SCSS module; `className`, `style` and the other props go to the root.
 */
export const Table: React.FC<TableProps> = ({
  scrollShadows,
  children,
  fullWidth,
  className,
  ...props
}) => {
  const shadows = useMemo(
    () => getTableScrollShadows(scrollShadows),
    [scrollShadows],
  );

  if (React.Children.toArray(children).length === 0) {
    return null;
  }

  const {
    as: Component = 'div',
    ...elementProps
  }: typeof props & StyledComponentProps = props;
  delete elementProps.forwardedAs;
  delete elementProps.theme;

  return (
    <Component
      {...elementProps}
      className={
        className ? `${tableClasses.root} ${className}` : tableClasses.root
      }
    >
      <Scrollbar
        variant="secondary"
        scrollShadows={shadows}
      >
        <table className={getTableContentClassName(fullWidth)}>
          {children}
        </table>
      </Scrollbar>
    </Component>
  );
};

export * from './styled';
export * from './cell';
