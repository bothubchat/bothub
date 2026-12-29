import React from 'react';
import { Typography } from '@/ui/components/typography';
import { TableCellSkeleton } from './skeleton';
import { TableCellSize } from './types';
import { getTableCellClassName, tableCellClasses } from './class-names';

export interface TableCellProps
  extends Omit<React.ComponentProps<'td'>, 'ref'> {
  size?: TableCellSize;
}

// What a styled() wrapper may pass on besides the cell props: with
// `forwardedAs` it picks the element as `as`, like it did when TableCell
// rendered a styled component. `theme` and `forwardedAs` never reached the
// DOM.
type StyledComponentProps = {
  as?: React.ElementType;
  forwardedAs?: unknown;
  theme?: unknown;
};

/**
 * A cell of a Table: a string child (or TableCellSkeleton) is set as its
 * text. Styled with an SCSS module.
 */
export const TableCell: React.FC<TableCellProps> = ({
  size = 'md',
  className,
  children,
  ...props
}) => {
  const isText =
    typeof children === 'string' ||
    (React.isValidElement(children) && children.type === TableCellSkeleton);

  const {
    as: Component = 'td',
    ...elementProps
  }: typeof props & StyledComponentProps = props;
  delete elementProps.forwardedAs;
  delete elementProps.theme;
  const classNames = getTableCellClassName(size);

  return (
    <Component
      {...elementProps}
      className={className ? `${classNames} ${className}` : classNames}
    >
      {isText && (
        <Typography
          variant="body-s-medium"
          className={tableCellClasses.text}
        >
          {children}
        </Typography>
      )}
      {!isText && children}
    </Component>
  );
};

export * from './types';
export * from './styled';
export * from './skeleton';
