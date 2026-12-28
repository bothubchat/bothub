import {
  getMessageColorKind,
  MessageColorClassNames,
} from '../../../class-names';
import classes from './styles.module.scss';

export { classes as messageCodeContentClasses };

const createClassNames = (own: string): MessageColorClassNames => ({
  default: `${classes.code} ${own} ${classes.default}`,
  green: `${classes.code} ${own} ${classes.green}`,
  purple: `${classes.code} ${own} ${classes.purple}`,
  custom: `${classes.code} ${own} ${classes.custom}`,
});

const plainClassNames = createClassNames(classes.plain);
const highlightedClassNames = createClassNames(classes.highlighted);

/**
 * The classes of the `code` element: `language` after them, highlight.js
 * picks the language of the code from it.
 */
export const getMessageCodeClassName = (
  highlighted: boolean,
  color: string,
  language: string,
): string => {
  const className = (highlighted ? highlightedClassNames : plainClassNames)[
    getMessageColorKind(color)
  ];

  return language ? `${className} ${language}` : className;
};
