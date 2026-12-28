import React from 'react';
import { Typography } from '@/ui/components/typography';
import { ExclamationIcon } from '@/ui/icons/exclamation';
import { themeVariableName } from '@/ui/theme/vars';
import { inputMessageClasses as classes } from './class-names';

// The color of the text (`.warning`).
const iconFill = `var(${themeVariableName('colors.accent.primaryLight')})`;

/** A line under the files: why sending is unavailable or what it will do. */
export const InputMessageWarning: React.FC<React.PropsWithChildren> = ({
  children,
}) => (
  <Typography
    variant="body-m-regular"
    className={classes.warning}
  >
    <ExclamationIcon fill={iconFill} />
    {children}
  </Typography>
);
