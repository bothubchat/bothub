import type React from 'react';
import classes from './styles.module.scss';

export { classes as messageListClasses };

/** The counter of an ordered list follows its `start`. */
export const getMessageListStyle = (
  start: number | undefined,
  style?: React.CSSProperties,
): React.CSSProperties | undefined =>
  start ? { ...style, counterSet: `item ${start - 1}` } : style;
