import React, { memo, useCallback, useMemo } from 'react';
import {
  SelectFieldDataItem,
  SelectFieldDataItemComplex,
  SelectFieldSize,
  ValueType,
} from '@/ui/components/select-field/types';
import {
  getSelectFieldEmptyClassName,
  getSelectFieldOptionsClassName,
  getSelectFieldRadioClassName,
  selectFieldOptionsClasses as classes,
} from './class-names';
import { Tooltip, TooltipConsumer } from '@/ui/components/tooltip';
import { IconProvider } from '@/ui/components/icon';
import { useTheme } from '@/ui/theme';
import { useEventCallback } from '@/ui/utils';
import { SelectFieldCollapseOption } from '../collapse';
import { SearchDataIcon } from '@/ui/icons/search-data';
import { Radio } from '@/ui/components/radio';
import { Typography } from '@/ui/components/typography';
import {
  getSelectFieldOptionClassName,
  getSelectFieldOptionStyle,
  getSelectFieldOptionTextClassName,
  getSelectFieldOptionTextVariant,
  selectFieldOptionClasses,
} from '../select-field-option/class-names';
import { SelectFieldOption } from '../select-field-option';
import { StarsIcon } from '@/ui/icons/stars';
import { Checkbox } from '@/ui/components/checkbox';
import { SelectFieldCheckboxGroupOption } from '../checkbox-group';
import {
  SelectFieldGroupCheckboxClickEventHandler,
  SelectFieldOptionClickEventHandler,
  SelectFieldOptionsProps,
} from '../types';
import {
  getSelectFieldItemKey,
  getSelectFieldSelectedKeys,
} from '../../../helpers';

const MAX_LABEL_LENGTH = 64;

const radioLabelVariant = (size: SelectFieldSize) =>
  size === 'large' ? 'body-m-semibold' : 'input-sm';

const getLongLabel = (item: SelectFieldDataItemComplex): string | null =>
  typeof item.label === 'string' && item.label.length > MAX_LABEL_LENGTH
    ? item.label
    : null;

const hasOptionTooltip = (item: SelectFieldDataItemComplex): boolean =>
  !!item.tooltip || getLongLabel(item) !== null;

const getOptionTooltipProps = (item: SelectFieldDataItemComplex) => {
  const longLabel = getLongLabel(item);

  return {
    ...item.tooltip,
    ...(longLabel !== null && {
      placement: 'top-left' as const,
      label: longLabel,
      disabled: false,
    }),
  };
};

/*
 * Every option is a memoized component that gets the same click handler: the
 * clicked item is found by `data-index`. So rerendering the list (new value,
 * search, parent render) only rerenders the options whose props changed.
 */

interface SelectFieldStringOptionProps {
  item: string;
  index: number;
  selected: boolean;
  size: SelectFieldSize;
  selectedColor?: string;
  onClick: React.MouseEventHandler<HTMLElement>;
}

const SelectFieldStringOption = memo(
  ({
    item,
    index,
    selected,
    size,
    selectedColor,
    onClick,
  }: SelectFieldStringOptionProps) => {
    const state = { selected, disabled: false, size, selectedColor };

    return (
      <div
        className={getSelectFieldOptionClassName(state)}
        style={getSelectFieldOptionStyle(state)}
        data-test={item}
        data-index={index}
        onClick={onClick}
      >
        <div className={selectFieldOptionClasses.side}>
          <Typography
            variant={getSelectFieldOptionTextVariant(size)}
            className={getSelectFieldOptionTextClassName(selected)}
          >
            {item}
          </Typography>
        </div>
      </div>
    );
  },
);

interface SelectFieldItemOptionProps {
  item: SelectFieldDataItemComplex;
  index: number;
  size: SelectFieldSize;
  onClick: React.MouseEventHandler<HTMLElement>;
}

const SelectFieldRadioOption = memo(
  ({ item, index, size, onClick }: SelectFieldItemOptionProps) => {
    if (hasOptionTooltip(item)) {
      return (
        <Tooltip {...getOptionTooltipProps(item)}>
          <TooltipConsumer>
            {({ handleTooltipMouseEnter, handleTooltipMouseLeave }) => (
              <div
                className={getSelectFieldRadioClassName(
                  item.selected,
                  item.disabled,
                )}
                onPointerDown={handleTooltipMouseEnter}
                onPointerLeave={handleTooltipMouseLeave}
                onMouseEnter={handleTooltipMouseEnter}
                onMouseLeave={handleTooltipMouseLeave}
                onClick={onClick}
                data-test={item.label}
                data-index={index}
              >
                {/* A label around the Radio below, the former styled label. */}
                {/* eslint-disable-next-line jsx-a11y/label-has-associated-control */}
                <label className={classes['radio-title-and-radio']}>
                  {item.icon && (
                    <IconProvider size={size === 'large' ? 24 : 16}>
                      {item.icon}
                    </IconProvider>
                  )}
                  {item.label && (
                    <div className={classes['radio-label-wrapper']}>
                      <Typography
                        variant={radioLabelVariant(size)}
                        className={classes['radio-label']}
                      >
                        {item.label}
                      </Typography>
                      {item.best_model && <StarsIcon size={18} />}
                    </div>
                  )}
                  <Radio
                    type="radio"
                    checked={!!item.selected}
                    name={item.radioName}
                    disabled={item.disabled}
                    icon={item.disabled ? item.end : undefined}
                  />
                </label>

                {item.description && (
                  <Typography variant="body-m-regular">
                    {item.description}
                  </Typography>
                )}
              </div>
            )}
          </TooltipConsumer>
        </Tooltip>
      );
    }

    return (
      <div
        className={getSelectFieldRadioClassName(item.selected, item.disabled)}
        data-test={item.label}
        data-index={index}
        onClick={onClick}
      >
        {/* A label around the Radio below, the former styled label. */}
        {/* eslint-disable-next-line jsx-a11y/label-has-associated-control */}
        <label className={classes['radio-title-and-radio']}>
          {typeof item.label === 'string' && item.label.length && (
            <Typography
              variant={radioLabelVariant(size)}
              className={classes['radio-label']}
            >
              {item.label}
            </Typography>
          )}
          {typeof item.label !== 'string' && item.label}
          <Radio
            type="radio"
            checked={item.selected ?? false}
            name={item.radioName}
            disabled={item.disabled}
            icon={item.disabled ? item.end : undefined}
          />
        </label>

        {item.description && (
          <Typography variant="body-m-regular">{item.description}</Typography>
        )}
      </div>
    );
  },
);

const SelectFieldCheckboxOption = memo(
  ({ item, index, onClick }: Omit<SelectFieldItemOptionProps, 'size'>) => {
    const theme = useTheme();
    const includeLabel = Boolean(item.label);

    return (
      <div
        className={classes.checkbox}
        data-index={index}
        onClick={onClick}
      >
        <div className={classes['checkbox-wrapper']}>
          <div className={classes['checkbox-left-side']}>
            {item.icon && (
              <IconProvider
                size={16}
                fill={theme.colors.base.white}
              >
                {item.icon}
              </IconProvider>
            )}
            <Typography
              variant="body-s-medium"
              className={classes['checkbox-name']}
            >
              {includeLabel ? item.label : item.email}
            </Typography>
          </div>

          <Checkbox
            displayFlex
            checked={item.selected}
            size={16}
          />
        </div>
        {includeLabel && item.email && (
          <Typography
            variant="body-s-regular"
            className={classes['checkbox-mail']}
          >
            {item.email}
          </Typography>
        )}
      </div>
    );
  },
);

interface SelectFieldDefaultOptionProps extends SelectFieldItemOptionProps {
  selected: boolean;
  selectedColor?: string;
}

const SelectFieldDefaultOption = memo(
  ({
    item,
    index,
    selected,
    size,
    selectedColor,
    onClick,
  }: SelectFieldDefaultOptionProps) => {
    const disabled = !!item.disabled;

    if (hasOptionTooltip(item)) {
      return (
        <Tooltip {...getOptionTooltipProps(item)}>
          <TooltipConsumer>
            {({ handleTooltipMouseEnter, handleTooltipMouseLeave }) => (
              <SelectFieldOption
                item={item}
                selected={selected}
                disabled={disabled}
                size={size}
                selectedColor={selectedColor}
                onClick={onClick}
                onMouseEnter={handleTooltipMouseEnter}
                onMouseLeave={handleTooltipMouseLeave}
                data-test={item.label}
                data-index={index}
              />
            )}
          </TooltipConsumer>
        </Tooltip>
      );
    }

    return (
      <SelectFieldOption
        data-test={item.label}
        data-index={index}
        item={item}
        selected={selected}
        disabled={disabled}
        size={size}
        selectedColor={selectedColor}
        onClick={onClick}
      />
    );
  },
);

interface SelectFieldCollapseItemProps {
  item: SelectFieldDataItemComplex;
  value: ValueType;
  size: SelectFieldSize;
  disableSelect: boolean;
  selectedColor?: string;
  onGroupCheckboxClick?: SelectFieldGroupCheckboxClickEventHandler;
  onOptionClick?: SelectFieldOptionClickEventHandler;
}

const SelectFieldCollapseItem = memo(
  ({
    item,
    value,
    size,
    disableSelect,
    selectedColor,
    onGroupCheckboxClick,
    onOptionClick,
  }: SelectFieldCollapseItemProps) => {
    const props = {
      size,
      item,
      onClick: item.onClick,
      icon: item.disabled ? item.end : undefined,
      children: (
        <SelectFieldOptions
          value={value}
          data={item.data ?? []}
          size={size}
          disableSelect={disableSelect}
          selectedColor={selectedColor}
          onGroupCheckboxClick={onGroupCheckboxClick}
          onOptionClick={onOptionClick}
        />
      ),
    };

    if (hasOptionTooltip(item)) {
      return (
        <Tooltip {...getOptionTooltipProps(item)}>
          <TooltipConsumer>
            {({ handleTooltipMouseEnter, handleTooltipMouseLeave }) => (
              <SelectFieldCollapseOption
                {...props}
                onPointerDown={handleTooltipMouseEnter}
                onPointerLeave={handleTooltipMouseLeave}
                onMouseEnter={handleTooltipMouseEnter}
                onMouseLeave={handleTooltipMouseLeave}
              />
            )}
          </TooltipConsumer>
        </Tooltip>
      );
    }

    return <SelectFieldCollapseOption {...props} />;
  },
);

const SelectFieldOptionsComponent = ({
  value,
  data,
  size,
  disableSelect = false,
  selectedColor,
  onGroupCheckboxClick,
  onOptionClick,
  ...props
}: SelectFieldOptionsProps) => {
  const theme = useTheme();

  const selectedKeys = useMemo(
    () => getSelectFieldSelectedKeys(value),
    [value],
  );

  const handleItemClick = useEventCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      const item: SelectFieldDataItem | undefined =
        data[Number(event.currentTarget.dataset.index)];

      if (item !== undefined) {
        onOptionClick?.(item);
      }
    },
  );

  const handleControlItemClick = useCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      event.preventDefault();
      handleItemClick(event);
    },
    [handleItemClick],
  );

  return (
    <div
      {...props}
      className={
        props.className
          ? `${getSelectFieldOptionsClassName(size)} ${props.className}`
          : getSelectFieldOptionsClassName(size)
      }
    >
      {data.map((item, index) => {
        if (typeof item === 'string') {
          return (
            <SelectFieldStringOption
              key={index}
              item={item}
              index={index}
              selected={selectedKeys.has(item)}
              size={size}
              selectedColor={selectedColor}
              onClick={handleItemClick}
            />
          );
        }

        if (item.type === 'divider') {
          return (
            <div
              key={item.id ?? item.value ?? `divider-${index}`}
              className={classes.divider}
            />
          );
        }

        if (item.type === 'label') {
          return (
            <Typography
              key={item.id ?? item.value ?? `label-${index}`}
              variant="body-m-medium"
              className={classes['option-label']}
            >
              {item.label}
            </Typography>
          );
        }

        if (item.type === 'empty' && item.label) {
          return (
            <div
              className={getSelectFieldEmptyClassName(size)}
              key={item.id ?? item.value ?? `empty-${index}`}
            >
              <IconProvider
                size={34}
                fill={theme.colors.grayScale.gray1}
              >
                {item.icon ?? <SearchDataIcon />}
              </IconProvider>
              <Typography
                variant="input-sm"
                className={classes['empty-text']}
              >
                {item.label}
              </Typography>
            </div>
          );
        }

        if (item.type === 'radio') {
          return (
            <SelectFieldRadioOption
              key={item.id ?? item.value ?? `radio-${index}`}
              item={item}
              index={index}
              size={size}
              onClick={handleControlItemClick}
            />
          );
        }

        if (item.type === 'checkbox') {
          return (
            <SelectFieldCheckboxOption
              key={item.id ?? item.value ?? `checkbox-${index}`}
              item={item}
              index={index}
              onClick={handleControlItemClick}
            />
          );
        }

        if (item.type === 'collapse' && item.data) {
          return (
            <SelectFieldCollapseItem
              key={item.id ?? item.value ?? `collapse-${index}`}
              item={item}
              value={value}
              size={size}
              disableSelect={disableSelect}
              selectedColor={selectedColor}
              onGroupCheckboxClick={onGroupCheckboxClick}
              onOptionClick={onOptionClick}
            />
          );
        }

        if (item.type === 'checkbox-group' && item.data) {
          return (
            <SelectFieldCheckboxGroupOption
              key={item.id ?? item.value ?? `checkbox-group-${index}`}
              SelectFieldOptions={SelectFieldOptions}
              data={item.data}
              size={size}
              value={value}
              icon={item.disabled ? item.end : undefined}
              disableSelect={disableSelect}
              selectedColor={selectedColor}
              onGroupCheckboxClick={onGroupCheckboxClick}
              onOptionClick={onOptionClick}
              item={item}
            />
          );
        }

        return (
          <SelectFieldDefaultOption
            key={item.id ?? item.value ?? index}
            item={item}
            index={index}
            selected={
              selectedKeys.has(getSelectFieldItemKey(item)) && !disableSelect
            }
            size={size}
            selectedColor={selectedColor}
            onClick={handleItemClick}
          />
        );
      })}
    </div>
  );
};

export const SelectFieldOptions = memo(SelectFieldOptionsComponent);
