import React, { ComponentProps, memo } from 'react';
import { IconProvider } from '@/ui/components/icon';
import { Typography } from '@/ui/components/typography';
import { SelectFieldDataItemComplex, SelectFieldSize } from '../../types';
import { useTheme } from '@/ui/theme';
import {
  getSelectFieldColorOptionTextClassName,
  getSelectFieldOptionClassName,
  getSelectFieldOptionStyle,
  getSelectFieldOptionTextClassName,
  getSelectFieldOptionTextVariant,
  selectFieldOptionClasses as classes,
  selectFieldOptionProperties,
} from './class-names';

export type SelectFieldOptionProps = {
  item: SelectFieldDataItemComplex;
  selected: boolean;
  disabled: boolean;
  size: SelectFieldSize;
  selectedColor?: string;
} & ComponentProps<'div'>;

export const SelectFieldOption = memo(
  ({
    item,
    selected,
    disabled,
    size,
    selectedColor,
    className,
    style,
    ...rest
  }: SelectFieldOptionProps) => {
    const theme = useTheme();
    const state = {
      selected,
      disabled,
      size,
      selectedColor,
      backgroundHoverColor: item.backgroundHoverColor,
    };
    const classNames = getSelectFieldOptionClassName(state);
    const optionStyle = getSelectFieldOptionStyle(state);

    return (
      <div
        {...rest}
        className={className ? `${classNames} ${className}` : classNames}
        style={optionStyle ? { ...optionStyle, ...style } : style}
      >
        <div className={classes.side}>
          {item.icon && (
            <IconProvider
              fill={theme.colors.base.white}
              size={size === 'large' ? 24 : 18}
            >
              {item.icon}
            </IconProvider>
          )}
          {!item.color && (
            <Typography
              variant={getSelectFieldOptionTextVariant(size)}
              className={getSelectFieldOptionTextClassName(selected, item.bold)}
            >
              {typeof item.label === 'string' && item.label && (
                <>
                  {item.label.slice(0, 64)}
                  {item.label.length > 64 && '...'}
                </>
              )}
              {!item.label && item.value}
            </Typography>
          )}
          {item.color && (
            <span
              className={classes.color}
              style={
                {
                  [selectFieldOptionProperties.color]:
                    item.color === theme.colors.accent.primary && selected
                      ? theme.colors.accent.primaryLight
                      : item.color,
                } as React.CSSProperties
              }
            />
          )}
          {typeof item.label !== 'string' && item.label && item.label}
          {item.color && (
            <Typography
              variant="input-sm"
              className={getSelectFieldColorOptionTextClassName(selected)}
            >
              {typeof item.label === 'string' && item.label && (
                <>
                  {typeof item.label === 'string' && item.label.slice(0, 64)}
                  {typeof item.label === 'string' &&
                    item.label.length > 64 &&
                    '...'}
                </>
              )}
              {!item.label && item.value}
            </Typography>
          )}
        </div>
        {item.end && (
          <div className={classes.side}>
            <IconProvider size={16}>{item.end}</IconProvider>
          </div>
        )}
      </div>
    );
  },
);
