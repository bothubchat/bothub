import React from 'react';
// The Skeleton CSS first: the skeleton line overrides its size and radius at
// the same specificity. The module, not only the component: a bundler keeps
// a bare import only of a file with side effects.
import '@/ui/components/skeleton/styles.module.scss';
import { Skeleton } from '@/ui/components/skeleton';
import classes from './styles.module.scss';

export interface ProgressProps {
  className?: string;
  value?: number;
  min?: number;
  max?: number;
  fullWidth?: boolean;
  skeleton?: boolean;
}

const rootClasses = {
  limited: `${classes.root} ${classes['limited-width']}`,
  fullWidth: classes.root,
};

const lineClasses = `${classes.line} ${classes.track}`;

export const Progress: React.FC<ProgressProps> = ({
  className,
  value = 50,
  min = 0,
  max = 100,
  fullWidth = false,
  skeleton = false,
}) => {
  const range: number = max - min;
  const percent: number = ((value - min) / range) * 100;
  const classNames = fullWidth ? rootClasses.fullWidth : rootClasses.limited;

  return (
    <div className={className ? `${classNames} ${className}` : classNames}>
      {!skeleton && (
        <div className={lineClasses}>
          <div
            className={classes.filled}
            style={{ width: `${percent}%` }}
          />
        </div>
      )}
      {skeleton && <Skeleton className={classes.line} />}
    </div>
  );
};
