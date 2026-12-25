import React from 'react';
import { Typography } from '@/ui/components/typography';
import { GearIcon } from '@/ui/icons/gear';
import classes from './styles.module.scss';

export interface DeveloperKeysProps extends React.PropsWithChildren {
  title?: string;
  empty?: React.ReactNode;
  add?: React.ReactNode;
}

/**
 * A list of DeveloperKey with a heading, `empty` when there are none and
 * the `add` buttons below. Styled with an SCSS module.
 */
export const DeveloperKeys: React.FC<DeveloperKeysProps> = ({
  title,
  empty,
  add,
  children,
}) => (
  <div className={classes.root}>
    {title && (
      <div className={classes.header}>
        <GearIcon
          size={50}
          className={classes.icon}
        />
        <Typography
          component="h3"
          variant="h2"
        >
          {title}
        </Typography>
      </div>
    )}
    {React.Children.toArray(children).length === 0 && empty}
    {React.Children.toArray(children).length !== 0 && (
      <div className={classes.items}>{children}</div>
    )}
    <div className={classes.buttons}>{add}</div>
  </div>
);

export * from './styled';
