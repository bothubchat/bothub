import React from 'react';
// The CSS of Typography first: the label is a Typography whose margin the
// module overrides at the same specificity. Its module, not the component:
// a bundler keeps a bare import only of a file with side effects, and the
// package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import { Typography } from '@/ui/components/typography';
import classes from './styles.module.scss';

export interface PromptsProps extends React.PropsWithChildren {
  className?: string;
  label?: string;
}

/**
 * A list of PromptCard with a heading. Styled with an SCSS module, renders
 * in React Server Components too.
 */
export const Prompts: React.FC<PromptsProps> = ({
  className,
  label,
  children,
}) => (
  <div className={className ? `${classes.root} ${className}` : classes.root}>
    {label && (
      <Typography
        component="h2"
        variant="h3"
        className={classes.label}
      >
        {label}
      </Typography>
    )}
    <div className={classes.list}>{children}</div>
  </div>
);
