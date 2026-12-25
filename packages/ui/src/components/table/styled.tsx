import { styled } from 'styled-components';
import { Scrollbar } from '@/ui/components/scrollbar';
import { getTableContentClassName, tableClasses } from './class-names';
import { getTableScrollShadows } from './scroll-shadows';

// Table renders plain elements with the classes of `styles.module.scss`.
// The styled parts below are kept for the apps, which build their tables of
// TableHead, TableBody and TableRow (client, admin, nextjs-client; admin
// also extends TableRow with styled()): they add those classes and no rules
// of their own, and their component id is their class, so a `${TableRow}`
// selector matches the rows the table module styles. Called without a
// template literal, so that babel-plugin-styled-components doesn't replace
// the ids.

/** @deprecated Use `Table`. */
export const TableStyled = styled.div
  .attrs({ className: tableClasses.root })
  .withConfig({ componentId: tableClasses.root })({});

/** @deprecated Use `Table`, it renders this scrollbar. */
export const TableScrollbarWrapper = styled(Scrollbar).attrs(
  ({ scrollShadows }) => ({
    variant: 'secondary',
    scrollShadows: getTableScrollShadows(scrollShadows),
  }),
)``;

/** @deprecated Use `Table`. */
export const TableContent = styled.table
  .attrs<{ $fullWidth?: boolean }>(({ $fullWidth }) => ({
    className: getTableContentClassName($fullWidth),
  }))
  .withConfig({ componentId: tableClasses.content })({});

export const TableHead = styled.thead
  .attrs({ className: tableClasses.head })
  .withConfig({ componentId: tableClasses.head })({});

export const TableBody = styled.tbody
  .attrs({ className: tableClasses.body })
  .withConfig({ componentId: tableClasses.body })({});

export const TableRow = styled.tr
  .attrs({ className: tableClasses.row })
  .withConfig({ componentId: tableClasses.row })({});
