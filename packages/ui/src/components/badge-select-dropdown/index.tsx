import { memo } from 'react';
import {
  SelectFieldChangeEventHandler,
  SelectFieldDataItem,
  SelectFieldSize,
  SelectFieldValueChangeEventHandler,
  SelectModal,
  useSelectField,
  UseSelectFieldProps,
} from '../select-field';
import { Variant } from './types';
import { useTheme } from '@/ui/theme';
import { Typography } from '../typography';
import { ArrowDownIcon } from '@/ui/icons/arrow-down';
import {
  badgeSelectDropdownClasses as classes,
  getBadgeSelectDropdownArrowClassName,
  getBadgeSelectDropdownClassName,
  getBadgeSelectDropdownStyle,
} from './class-names';

export type BadgeSelectDropdownProps = {
  options: SelectFieldDataItem[];
  value?: SelectFieldDataItem | null;
  variant?: Variant;
  colorButtonOpened?: string;
  className?: string;
  compactWidth?: boolean;
  modalStyles?: React.CSSProperties;
  size?: SelectFieldSize;
  search?: boolean;
  contentWidth?: number;
  searchPlaceholder?: string;
  openedModel?: string;
  onChange?: SelectFieldChangeEventHandler;
  onValueChange?: SelectFieldValueChangeEventHandler;
} & Omit<
  UseSelectFieldProps,
  'onChange' | 'multiple' | 'onValueChange' | 'value'
>;

export const BadgeSelectDropdown = memo(
  ({
    options,
    value: initialValue,
    // Has never changed the styles; kept out of the select props.
    variant: _,
    colorButtonOpened,
    className,
    compactWidth,
    modalStyles,
    size = 'small',
    search,
    contentWidth,
    searchPlaceholder,
    openedModel,
    ...useSelectFieldProps
  }: BadgeSelectDropdownProps) => {
    const theme = useTheme();

    const {
      isOpen,
      triggerRef,
      value,
      setValue,
      handleInputClick,
      ...selectModalProps
    } = useSelectField<HTMLButtonElement>({
      ...useSelectFieldProps,
      value: initialValue,
      multiple: false,
    });

    let label: React.ReactNode = '';
    if (typeof value === 'string') {
      label = value;
    }
    if (
      value &&
      typeof value !== 'string' &&
      !Array.isArray(value) &&
      value.label
    ) {
      label = value.label;
    }

    return (
      <>
        <button
          ref={triggerRef}
          type="button"
          onClick={(e) => handleInputClick(false, e)}
          className={
            className
              ? `${getBadgeSelectDropdownClassName(isOpen, colorButtonOpened)} ${className}`
              : getBadgeSelectDropdownClassName(isOpen, colorButtonOpened)
          }
          style={getBadgeSelectDropdownStyle(colorButtonOpened)}
        >
          <Typography
            variant="body-s-medium"
            className={classes.text}
          >
            {label}
          </Typography>

          <ArrowDownIcon
            size={16}
            className={getBadgeSelectDropdownArrowClassName(isOpen)}
          />
        </button>

        <SelectModal
          data={options}
          isOpen={isOpen}
          setValue={setValue}
          value={value}
          compactWidth={compactWidth}
          selectedColor={theme.colors.grayScale.gray2}
          modalStyles={modalStyles}
          size={size}
          search={search}
          contentWidth={contentWidth}
          searchPlaceholder={searchPlaceholder}
          openedModel={openedModel}
          {...selectModalProps}
        />
      </>
    );
  },
);

export * from './styled';
