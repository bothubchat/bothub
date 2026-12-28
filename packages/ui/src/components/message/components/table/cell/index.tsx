import React from 'react';
import { Typography } from '@/ui/components/typography';
import { useTheme } from '@/ui/theme';
import { useMessage } from '../../../context';
import {
  getMessageColorStyle,
  joinClassName,
  takeElement,
} from '../../class-names';
import {
  getMessageTableCellTextClassName,
  messageTableCellClasses,
  messageTableHeadCellClassName,
} from './class-names';

export interface MessageTableCellProps extends React.PropsWithChildren {
  className?: string;
  style?: React.CSSProperties;
  head?: boolean;
}

export const MessageTableCell: React.FC<MessageTableCellProps> = ({
  className,
  style,
  head = false,
  children,
  ...props
}) => {
  const { color } = useMessage();
  const { mode } = useTheme();
  const Cell = takeElement(props, head ? 'th' : 'td');

  return (
    <Cell
      className={joinClassName(
        head ? messageTableHeadCellClassName : messageTableCellClasses.root,
        className,
      )}
      style={style}
      {...props}
    >
      <Typography
        variant="body-m-medium"
        className={getMessageTableCellTextClassName(head, color, mode)}
        style={getMessageColorStyle(color)}
      >
        {children}
      </Typography>
    </Cell>
  );
};

export * from './styled';
