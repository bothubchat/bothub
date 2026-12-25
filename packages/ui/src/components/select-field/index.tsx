import { useCallback, useMemo, useState } from 'react';

import { Skeleton } from '@/ui/components/skeleton';
import { Typography } from '@/ui/components/typography';
import { Button } from '@/ui/components/button';
import { ArrowDownIcon } from '@/ui/icons/arrow-down';
import { CloseIcon } from '@/ui/icons/close';
import { LoaderCircularGradientIcon } from '@/ui/icons/loader-circular-gradient';
import { SearchCircleIcon } from '@/ui/icons/search-circle';
import { SearchSimpleIcon } from '@/ui/icons/search-simple';
import { useControllableState } from '@/ui/utils';

import { SelectModalGeneralProps, SelectModal } from './select-modal';
import { SelectFieldInputValue } from './nodes';

import {
  SelectFieldDataItem,
  SelectFieldInputChangeEventHandler,
  SelectFieldInputType,
} from './types';

import { SelectFieldProvider } from './context';
import { useSelectField, UseSelectFieldProps } from './useSelectField';
import {
  getSelectFieldArrowClassName,
  getSelectFieldClassName,
  getSelectFieldInputClassName,
  getSelectFieldInputNativeClassName,
  getSelectFieldPlaceholderClassName,
  getSelectFieldSearchIconClassName,
  selectFieldClasses as classes,
  selectFieldInputLeftSideClassName,
} from './class-names';

/** The label of a field, for a string `label` (SelectFieldLabel). */
const SelectFieldLabelElement: React.FC<React.PropsWithChildren> = ({
  children,
}) => (
  <Typography
    variant="input-sm"
    className={classes.label}
  >
    {children}
  </Typography>
);

// The skeleton trigger: the same classes on every skeleton field.
const skeletonInputClassName = getSelectFieldInputClassName({
  open: false,
  error: false,
  disabled: false,
  skeleton: true,
  blur: false,
  loading: false,
  multiple: false,
});

export type SelectFieldProps = {
  className?: string;
  label?: string | boolean | React.ReactNode;
  placeholder?: string;
  fullWidth?: boolean;
  error?: string;
  skeleton?: boolean;
  searchSampleIcon?: boolean;
  enableInput?: boolean;
  inputType?: SelectFieldInputType;
  inputValue?: string;
  clearable?: boolean;
  loading?: boolean;
  dataTest?: string;
  onInputChange?: SelectFieldInputChangeEventHandler;
  onPointerLeave?: React.PointerEventHandler<HTMLDivElement>;
} & SelectModalGeneralProps &
  UseSelectFieldProps &
  React.PropsWithChildren;

export const SelectField = ({
  className,
  label,
  placeholder,
  data,
  fullWidth = false,
  contentWidth,
  error,
  skeleton = false,
  blur = false,
  size = 'small',
  disableSelect = false,
  disableScrollbar = false,
  empty,
  after,
  loading = false,
  searchSampleIcon = false,
  enableInput = false,
  inputType = 'text',
  inputValue: initialInputValue,
  clearable = false,
  disablePortal,
  tabs,
  search,
  searchPlaceholder,
  resetStyleState,
  children,
  modalWidth,
  dataTest,
  selectedColor,
  compactWidth,
  modalStyles,
  openedModel,
  onSearch,
  onOptionClick,
  onGroupCheckboxClick,
  onInputChange,
  onPointerLeave,
  ...useSelectFieldProps
}: SelectFieldProps) => {
  const {
    isOpen,
    triggerRef,
    value,
    disabled,
    multiple,
    handleClose,
    handleInputClick,
    setValue,
    ...selectModalProps
  } = useSelectField(useSelectFieldProps);

  const [inputValue, setInputValue] = useControllableState({
    value: initialInputValue,
    defaultValue: '',
    onChange: onInputChange,
  });

  const [isInputNativeFocus, setIsInputNativeFocus] = useState(false);

  const handleSelectClick = useCallback(
    (event: React.MouseEvent<HTMLElement>) => handleInputClick(false, event),
    [handleInputClick],
  );

  const handleNativeInputClick = useCallback(
    (event: React.MouseEvent<HTMLElement>) => handleInputClick(true, event),
    [handleInputClick],
  );

  const handleNativeInputFocus = useCallback(
    () => setIsInputNativeFocus(true),
    [],
  );

  const handleNativeInputBlur = useCallback(
    () => setIsInputNativeFocus(false),
    [],
  );

  const isSearch = useMemo(
    () => enableInput && inputType === 'search',
    [enableInput, inputType],
  );

  const isMultipleWithValues = useMemo(
    () => multiple && Array.isArray(value) && value.length > 0,
    [multiple, value],
  );

  const labelNode = useMemo(() => {
    if (skeleton && label !== undefined && label !== null) {
      return (
        <SelectFieldLabelElement>
          <Skeleton width={100} />
        </SelectFieldLabelElement>
      );
    }

    if (typeof label === 'string') {
      return <SelectFieldLabelElement>{label}</SelectFieldLabelElement>;
    }

    return label;
  }, [skeleton, label]);

  const handleValueDelete = useCallback(
    (item: SelectFieldDataItem, event: React.MouseEvent) => {
      event.stopPropagation();

      if (Array.isArray(value)) {
        if (typeof item === 'string') {
          setValue(
            value.filter((value) => {
              if (typeof value === 'string') {
                return value !== item;
              }

              return value.value !== item;
            }),
          );
          return;
        }

        setValue(
          value.filter((value) => {
            if (typeof value === 'string') {
              return value !== item.value;
            }

            return value.value !== item.value;
          }),
        );
      }

      handleClose();
    },
    [value, setValue, handleClose],
  );

  const handleInputChange = useCallback<
    React.ChangeEventHandler<HTMLInputElement>
  >(
    (event) => {
      setInputValue(event.currentTarget.value);
    },
    [setInputValue],
  );

  const handleClear = useCallback(
    (event: React.MouseEvent) => {
      // The button is inside the trigger: without this the click would also
      // open the modal right after clearing the value.
      event.stopPropagation();
      setValue(null);
      setInputValue('');
    },
    [setValue, setInputValue],
  );

  return (
    <SelectFieldProvider
      selectRef={triggerRef}
      handleSelectClick={handleSelectClick}
    >
      <div
        className={
          className
            ? `${getSelectFieldClassName(fullWidth, disabled)} ${className}`
            : getSelectFieldClassName(fullWidth, disabled)
        }
        onPointerLeave={onPointerLeave}
      >
        {labelNode}
        {children ?? (
          <>
            {skeleton ? (
              <div
                className={
                  blur
                    ? `${skeletonInputClassName} ${classes['input-blur']}`
                    : skeletonInputClassName
                }
                ref={triggerRef}
              >
                <Skeleton className={classes.skeleton} />
              </div>
            ) : (
              <div
                className={getSelectFieldInputClassName({
                  open: isOpen,
                  error: !!error,
                  disabled,
                  skeleton: false,
                  blur,
                  loading,
                  multiple: isMultipleWithValues,
                })}
                ref={triggerRef}
                onClick={handleSelectClick}
                data-test={dataTest}
              >
                <div className={selectFieldInputLeftSideClassName}>
                  {(!value || (Array.isArray(value) && value.length === 0)) && (
                    <>
                      {isSearch &&
                        (searchSampleIcon ? (
                          <SearchSimpleIcon
                            size={16}
                            className={getSelectFieldSearchIconClassName(
                              isInputNativeFocus,
                            )}
                          />
                        ) : (
                          <SearchCircleIcon
                            size={16}
                            className={getSelectFieldSearchIconClassName(
                              isInputNativeFocus,
                            )}
                          />
                        ))}
                      {enableInput ? (
                        <input
                          className={getSelectFieldInputNativeClassName(
                            !!disabled,
                          )}
                          type={inputType}
                          value={inputValue}
                          placeholder={placeholder}
                          disabled={disabled}
                          onClick={handleNativeInputClick}
                          onChange={handleInputChange}
                          onFocus={handleNativeInputFocus}
                          onBlur={handleNativeInputBlur}
                        />
                      ) : (
                        <Typography
                          variant="input-sm"
                          className={getSelectFieldPlaceholderClassName(isOpen)}
                        >
                          {placeholder}
                        </Typography>
                      )}
                    </>
                  )}
                  <SelectFieldInputValue
                    value={value}
                    handleValueDelete={handleValueDelete}
                  />
                </div>
                <div className={classes['input-side']}>
                  {((value && (clearable || enableInput)) ||
                    (isSearch && !loading && inputValue)) && (
                    <Button
                      variant="text"
                      iconSize={12}
                      className={classes['clear-button']}
                      onClick={handleClear}
                    >
                      <CloseIcon />
                    </Button>
                  )}
                  {loading && <LoaderCircularGradientIcon />}
                  <ArrowDownIcon
                    size={16}
                    className={getSelectFieldArrowClassName(isOpen)}
                  />
                </div>
              </div>
            )}
          </>
        )}
        <SelectModal
          {...selectModalProps}
          isOpen={isOpen}
          data={data}
          contentWidth={contentWidth}
          size={size}
          disableSelect={disableSelect}
          disableScrollbar={disableScrollbar}
          empty={empty}
          after={after}
          tabs={tabs}
          search={search}
          searchPlaceholder={searchPlaceholder}
          resetStyleState={resetStyleState}
          blur={blur}
          disablePortal={disablePortal}
          value={value}
          multiple={multiple}
          onSearch={onSearch}
          onOptionClick={onOptionClick}
          onGroupCheckboxClick={onGroupCheckboxClick}
          handleClose={handleClose}
          setValue={setValue}
          modalWidth={modalWidth}
          selectedColor={selectedColor}
          compactWidth={compactWidth}
          modalStyles={modalStyles}
          openedModel={openedModel}
        />
        {error && (
          <Typography
            variant="input-sm"
            className={classes['error-text']}
          >
            {error}
          </Typography>
        )}
      </div>
    </SelectFieldProvider>
  );
};

export * from './types';
export * from './styled';
export * from './context';
export * from './select-modal';
export * from './useSelectField';
