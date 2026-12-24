import React from 'react';
import { Typography } from '@/ui/components/typography';
import { breadcrumbsClasses as classes } from './class-names';

export const Breadcrumbs: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className }) => (
  <div className={className ? `${classes.root} ${className}` : classes.root}>
    {React.Children.map(children, (child, index) => (
      <>
        <React.Fragment key={index}>{child}</React.Fragment>
        {index !== React.Children.count(children) - 1 && (
          <Typography
            key={`separator-${index}`}
            variant="body-m-regular"
            component="p"
            className={classes.separator}
          >
            /
          </Typography>
        )}
      </>
    ))}
  </div>
);

export { BreadcrumbsItem } from './styled';
