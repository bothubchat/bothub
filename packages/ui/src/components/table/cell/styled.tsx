import { styled } from 'styled-components';
import { Typography } from '@/ui/components/typography';
import { Skeleton } from '@/ui/components/skeleton';
import { TableCellSize } from './types';
import { getTableCellClassName, tableCellClasses } from './class-names';

// TableCell renders a plain `td` with the classes of `styles.module.scss`.
// The styled parts below are kept for code that uses them directly: they
// add those classes and no rules of their own, and their component id is
// their class, so `${TableCellStyled}` in a styled component selects the
// cells of TableCell too. Called without a template literal, so that
// babel-plugin-styled-components doesn't replace the ids.

export interface TableCellStyledProps {
  $size: TableCellSize;
}

/** @deprecated Use `TableCell`. */
export const TableCellStyled = styled.td
  .attrs<TableCellStyledProps>(({ $size }) => ({
    className: getTableCellClassName($size),
  }))
  .withConfig({ componentId: tableCellClasses.root })({});

/** The text of a cell, for children that aren't a plain string. */
export const TableCellText = styled(Typography)
  .attrs({ variant: 'body-s-medium', className: tableCellClasses.text })
  .withConfig({ componentId: tableCellClasses.text })({});

/** The skeleton of a cell's text (the client app renders it). */
export const TableCellSkeleton = styled(Skeleton).attrs({ width: 90 })``;
