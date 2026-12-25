import { styled } from 'styled-components';
import { messageTableClasses as classes } from './class-names';

// MessageTable renders plain elements with the classes of
// `styles.module.scss`. The styled parts below add those classes and no
// rules of their own, their component ids are the classes (see
// bold/styled.tsx). The parts of its content are for the children of a
// MessageTable: the module styles the cells by them.

/** @deprecated Use `MessageTable`. */
export const MessageTableStyled = styled.div
  .attrs({ className: classes.root })
  .withConfig({ componentId: classes.root })({});

/** @deprecated Use `MessageTable`. */
export const MessageTableContent = styled.table
  .attrs({ className: classes.content })
  .withConfig({ componentId: classes.content })({});

export const MessageTableHead = styled.thead
  .attrs({ className: classes.head })
  .withConfig({ componentId: classes.head })({});

export const MessageTableBody = styled.tbody
  .attrs({ className: classes.body })
  .withConfig({ componentId: classes.body })({});

export const MessageTableRow = styled.tr
  .attrs({ className: classes.row })
  .withConfig({ componentId: classes.row })({});
