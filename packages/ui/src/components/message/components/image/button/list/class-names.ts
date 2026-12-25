import classes from './styles.module.scss';

export { classes as messageImageButtonsClasses };

const columnClassName = `${classes.content} ${classes.column}`;

export const getMessageImageButtonsContentClassName = (
  column: boolean,
): string => (column ? columnClassName : classes.content);
