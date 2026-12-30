import React, { useCallback, useMemo } from 'react';
import { Image } from '@/ui/components/image';
import { Radio } from '@/ui/components/radio';
import { Typography } from '@/ui/components/typography';
import { themeVariableName } from '@/ui/theme/vars';
import { themeCardClasses as classes } from './class-names';

import DarkUrl from './assets/dark.svg';
import LightUrl from './assets/light.svg';

import { DarkIcon } from '@/ui/icons/dark';
import { LightIcon } from '@/ui/icons/light';
import { SystemIcon } from '@/ui/icons/system';

import { IconProvider } from '../../icon';

// The text color of the current theme, not of the one the card stands for.
const iconFill = `var(${themeVariableName('colors.base.white')})`;

// The card handles the click.
const stopPropagation = (event: React.MouseEvent) => event.stopPropagation();

const darkLightUrls = {
  dark: DarkUrl,
  light: LightUrl,
};

export type ThemeCardVariantType = 'dark' | 'light' | 'system';

export interface ThemeCardProps {
  variant: ThemeCardVariantType;
  title?: string;
  checked?: boolean;
  isSystemDark?: boolean;
  onClick?: (variant: ThemeCardVariantType) => unknown;
}

export const ThemeCard: React.FC<ThemeCardProps> = ({
  variant,
  title,
  checked = false,
  isSystemDark,
  onClick,
}) => {
  const imageUrls = useMemo(
    () => ({
      ...darkLightUrls,
      system: isSystemDark ? DarkUrl : LightUrl,
    }),
    [isSystemDark],
  );

  const imgSrc = useMemo(() => imageUrls[variant], [imageUrls, variant]);

  const icon = useMemo(() => {
    switch (variant) {
      case 'dark':
        return <DarkIcon />;
      case 'light':
        return <LightIcon />;
      case 'system':
        return <SystemIcon />;
      default:
        return null;
    }
  }, [variant]);

  const handleClick = useCallback(() => {
    onClick?.(variant);
  }, [onClick, variant]);

  return (
    // eslint-disable-next-line react/button-has-type -- has no type: inside a form it submits
    <button
      className={classes.root}
      onClick={handleClick}
    >
      <div className={classes.topbar}>
        <Radio
          checked={checked}
          onClick={stopPropagation}
        />
        <div className={classes.title}>
          <IconProvider fill={iconFill}>{icon}</IconProvider>
          <Typography variant="body-m-medium">{title}</Typography>
        </div>
      </div>
      <Image
        className={classes.image}
        src={imgSrc}
        alt={`theme-${variant}`}
      />
    </button>
  );
};
