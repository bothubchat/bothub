import classes from './styles.module.scss';

export { classes as messageHrClasses };

const coloredClassName = `${classes.root} ${classes.colored}`;

export const getMessageHrClassName = (color: string): string =>
  color === 'default' ? classes.root : coloredClassName;
