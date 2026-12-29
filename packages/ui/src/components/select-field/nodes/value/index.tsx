import React from 'react';

import { IconProvider } from '@/ui/components/icon';
import { Chip } from '@/ui/components/chip';
import { Typography } from '@/ui/components/typography';
import { Tooltip, TooltipConsumer } from '@/ui/components/tooltip';
import { useTheme } from '@/ui/theme';

import { SelectFieldDataItem, ValueType } from '../../types';
import {
  selectFieldClasses as classes,
  selectFieldProperties,
} from '../../class-names';

export interface SelectFieldInputValueProps {
  value: ValueType;
  handleValueDelete: (
    item: SelectFieldDataItem,
    event: React.MouseEvent,
  ) => unknown;
}

export const SelectFieldInputValue: React.FC<SelectFieldInputValueProps> = ({
  value,
  handleValueDelete,
}) => {
  const theme = useTheme();

  if (!value || !['string', 'object'].includes(typeof value)) return null;

  if (typeof value === 'string') {
    return (
      <span className={classes.value}>
        <Typography
          variant="input-sm"
          className={classes['value-text']}
        >
          {value}
        </Typography>
      </span>
    );
  }

  if (Array.isArray(value)) {
    return (
      <div className={classes.values}>
        <div className={classes['value-list']}>
          {value.map((item, index) => {
            if (typeof item === 'string') {
              return (
                <Chip
                  key={item}
                  onDelete={handleValueDelete.bind(null, item)}
                >
                  {item}
                </Chip>
              );
            }

            return (
              <Chip
                key={item.id ?? item.value ?? index}
                onDelete={handleValueDelete.bind(null, item)}
              >
                {item.label ?? item.value}
              </Chip>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <span className={classes.value}>
      {value.icon && (
        <IconProvider
          fill={theme.colors.base.white}
          size={18}
        >
          {value.icon}
        </IconProvider>
      )}
      {value.color && (
        <span
          className={classes['value-color']}
          style={
            {
              [selectFieldProperties.valueColor]: value.color,
            } as React.CSSProperties
          }
        />
      )}
      {value.label && (
        <Tooltip
          label={value.label}
          placement="top-left"
          disabled={
            typeof value.label !== 'string' || value.label.length <= 128
          }
        >
          <TooltipConsumer>
            {({ handleTooltipMouseEnter, handleTooltipMouseLeave }) => (
              <Typography
                variant="input-sm"
                className={classes['color-value-text']}
                onMouseEnter={handleTooltipMouseEnter}
                onMouseLeave={handleTooltipMouseLeave}
              >
                {value.label}
              </Typography>
            )}
          </TooltipConsumer>
        </Tooltip>
      )}
      {!value.label && value.value && (
        <Typography
          variant="input-sm"
          className={classes['color-value-text']}
        >
          {value.value}
        </Typography>
      )}
    </span>
  );
};
