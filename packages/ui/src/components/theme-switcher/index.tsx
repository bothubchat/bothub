import React, { useCallback, useState } from 'react';
import { DarkIcon } from '@/ui/icons/dark';
import { LightIcon } from '@/ui/icons/light';
import { SystemIcon } from '@/ui/icons/system';
import { IconProvider } from '@/ui/components/icon';
import {
  getThemeSwitcherItemBackgroundClassName,
  themeSwitcherClasses as classes,
} from './class-names';
import { ThemeSwitcherMode } from './types';
import type { ThemeMode } from '@/ui/theme';
import { themeVariableName } from '@/ui/theme/vars';

const items: Array<ThemeSwitcherMode> = ['light', 'dark', 'system'];

const activeFill = `var(${themeVariableName('colors.base.white')})`;
const inactiveFill = `var(${themeVariableName('colors.grayScale.gray1')})`;

export type ThemeSwitcherChangeEventHandler = (mode: ThemeMode) => unknown;

export type ThemeSwitcherSystemClickEventHandler = () => unknown;

export interface ThemeSwitcherProps {
  mode?: ThemeSwitcherMode;
  defaultMode?: ThemeSwitcherMode;
  onChange?: ThemeSwitcherChangeEventHandler;
  onSystemClick?: ThemeSwitcherSystemClickEventHandler;
}

export const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({
  mode: initialMode,
  defaultMode = 'dark',
  onChange,
  onSystemClick,
}) => {
  const [mode, setMode] = useState<ThemeSwitcherMode>(
    initialMode ?? defaultMode,
  );
  // Follow `mode` when the parent changes it; a click still updates the
  // switcher right away.
  const [prevInitialMode, setPrevInitialMode] = useState(initialMode);
  if (prevInitialMode !== initialMode) {
    setPrevInitialMode(initialMode);
    if (initialMode !== undefined) {
      setMode(initialMode);
    }
  }

  const handleClick = useCallback(
    (newMode: ThemeSwitcherMode) => {
      setMode(newMode);

      if (newMode === 'system') {
        onSystemClick?.();
        return;
      }

      onChange?.(newMode);
    },
    [onChange, onSystemClick],
  );

  return (
    <div className={classes.root}>
      <span className={classes.list}>
        <span className={getThemeSwitcherItemBackgroundClassName(mode)} />
        {items.map((itemMode) => {
          const isActive = itemMode === mode;

          let icon: React.ReactNode;

          switch (itemMode) {
            case 'dark':
              icon = <DarkIcon />;
              break;
            case 'light':
              icon = <LightIcon />;
              break;
            case 'system':
              icon = <SystemIcon />;
              break;
          }

          return (
            // eslint-disable-next-line react/button-has-type -- no type, as the styled button had
            <button
              key={itemMode}
              className={classes.item}
              onClick={() => handleClick(itemMode)}
              data-test={`theme-${itemMode}`}
            >
              <span className={classes['item-content']}>
                <IconProvider
                  size={20}
                  fill={isActive ? activeFill : inactiveFill}
                >
                  {icon}
                </IconProvider>
              </span>
            </button>
          );
        })}
      </span>
    </div>
  );
};

export * from './types';
export * from './styled';
