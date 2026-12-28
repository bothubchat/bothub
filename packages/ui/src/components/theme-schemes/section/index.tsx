import React from 'react';
import { Radio } from '@/ui/components/radio';
import classes from './styles.module.scss';

export type ThemeSchemesSectionEventHandler = () => unknown;

export interface ThemeSchemesSectionProps {
  title?: string;
  children?: React.ReactNode;
  active?: boolean;
  onClick?: ThemeSchemesSectionEventHandler;
}

export const ThemeSchemesSection: React.FC<ThemeSchemesSectionProps> =
  React.memo(({ children, title, active = false, onClick }) => (
    <div className={classes.root}>
      <Radio
        label={title}
        checked={active}
        onClick={onClick}
      />
      <div className={classes.buttons}>{children}</div>
    </div>
  ));
