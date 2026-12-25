import React from 'react';
import { messageTableClasses } from './class-names';

export interface MessageTableProps extends React.PropsWithChildren {}

export const MessageTable: React.FC<MessageTableProps> = ({ children }) => (
  <div className={messageTableClasses.root}>
    <table className={messageTableClasses.content}>{children}</table>
  </div>
);

export * from './styled';
export * from './cell';
