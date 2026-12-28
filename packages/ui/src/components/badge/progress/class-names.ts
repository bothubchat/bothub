// The CSS of Typography first: the texts override its color at the same
// specificity. Its module, not the component: a bundler keeps a bare import
// only of a file with side effects, and the package marks the compiled SCSS
// (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import { themeVariableName } from '@/ui/theme/vars';
import classes from './styles.module.scss';
import type { BadgeProgressColor } from './types';

export { classes as badgeProgressClasses };

const primaryClassName = `${classes.root} ${classes.primary}`;
const whiteClassName = `${classes.root} ${classes.white}`;

export const getBadgeProgressClassName = (color: BadgeProgressColor): string =>
  color === 'primary' ? primaryClassName : whiteClassName;

const primaryLineClassName = `${classes.line} ${classes['line-primary']}`;
const whiteLineClassName = `${classes.line} ${classes['line-white']}`;

export const getBadgeProgressLineClassName = (
  color: BadgeProgressColor,
): string => (color === 'primary' ? primaryLineClassName : whiteLineClassName);

const loaderColors: Record<string, string> = {
  primary: `var(${themeVariableName('default.colors.base.white')})`,
  'white-green': `var(${themeVariableName('colors.gpt3')})`,
  'white-purple': `var(${themeVariableName('colors.gpt4')})`,
  'white-blue': `var(${themeVariableName('colors.accent.primary')})`,
};

/** The fill of the loader: by the name of a color, else the color itself. */
export const getBadgeProgressLoaderColor = (
  color: BadgeProgressColor,
): string =>
  Object.prototype.hasOwnProperty.call(loaderColors, color)
    ? loaderColors[color]
    : color;
