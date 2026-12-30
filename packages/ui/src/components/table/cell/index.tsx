import React from 'react';
import { Typography } from '@/ui/components/typography';
import { TableCellSkeleton } from './skeleton';
import { TableCellSize } from './types';
import { getTableCellClassName, tableCellClasses } from './class-names';

export interface TableCellProps
  extends Omit<React.ComponentProps<'td'>, 'ref'> {
  size?: TableCellSize;
}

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

  const classNames = getTableCellClassName(size);

  return (
    <td
      {...props}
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
    </td>
  );
};

export * from './types';
export * from './skeleton';
