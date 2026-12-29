import React, { useState } from 'react';
import {
  SelectFieldDataItem,
  SelectFieldSize,
} from '@/ui/components/select-field';
import { IconProvider } from '@/ui/components/icon';
import { Typography } from '@/ui/components/typography';
import { ArrowDownIcon } from '@/ui/icons/arrow-down';
import {
  getSelectFieldCollapseClassName,
  getSelectFieldCollapseHeadClassName,
  getSelectFieldCollapseHeadSideClassName,
  getSelectFieldCollapseIconSideClassName,
  selectFieldCollapseClasses as classes,
} from './class-names';
import { useTheme } from '@/ui/theme';
import { SelectFieldOptionClickEventHandler } from '../types';

export interface SelectFieldCollapseOptionProps
  extends React.PropsWithChildren,
    Pick<
      React.ComponentProps<'div'>,
      | 'onMouseEnter'
      | 'onMouseLeave'
      | 'onPointerDown'
      | 'onPointerUp'
      | 'onPointerLeave'
    > {
  size: SelectFieldSize;
  item: SelectFieldDataItem;
  onClick?: SelectFieldOptionClickEventHandler;
  icon?: React.ReactNode;
}

export const SelectFieldCollapseOption = ({
  size,
  item,
  children,
  onClick,
  icon,
  ...props
}: SelectFieldCollapseOptionProps) => {
  const theme = useTheme();

  const itemOpen = typeof item === 'string' ? undefined : item.open;

  const [isOpen, setIsOpen] = useState(itemOpen ?? false);
  // Follow `item.open` when it changes, without an extra effect commit.
  const [prevItemOpen, setPrevItemOpen] = useState(itemOpen);
  if (prevItemOpen !== itemOpen) {
    setPrevItemOpen(itemOpen);
    setIsOpen(Boolean(itemOpen));
  }

  const onCollapseClick = () => {
    setIsOpen((isOpen) => !isOpen);

    if (onClick) {
      onClick(item);
    }
  };

  let isDisabled: boolean;
  if (typeof item === 'string') {
    isDisabled = false;
  } else {
    isDisabled = !!item.disabled;
  }

  const label = typeof item === 'string' ? item : (item.label ?? item.value);

  return (
    <div
      {...props}
      className={getSelectFieldCollapseClassName(size)}
      data-test={label}
    >
      <div
        className={getSelectFieldCollapseHeadClassName(size, isDisabled)}
        {...(!isDisabled && {
          onClick: onCollapseClick,
        })}
      >
        <div className={getSelectFieldCollapseHeadSideClassName(size)}>
          {typeof item === 'object' && item.icon && (
            <IconProvider
              size={size === 'large' ? 24 : 16}
              fill={theme.colors.base.white}
            >
              {item.icon}
            </IconProvider>
          )}
          {typeof label === 'string' && label && label.length && (
            <Typography
              variant={size === 'large' ? 'body-m-semibold' : 'input-sm'}
              className={
                typeof item === 'object' && item.bold
                  ? classes['text-bold']
                  : undefined
              }
            >
              {label}
            </Typography>
          )}
          {typeof label !== 'string' && label && label}
        </div>
        <div className={getSelectFieldCollapseIconSideClassName(size)}>
          {icon || (
            <ArrowDownIcon
              size={16}
              className={classes.arrow}
              style={{
                transform: isOpen ? 'rotateZ(180deg)' : 'rotateZ(0deg)',
              }}
            />
          )}
        </div>
      </div>
      {isOpen && <div>{children}</div>}
    </div>
  );
};
