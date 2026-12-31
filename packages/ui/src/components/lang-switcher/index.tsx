import { memo, useCallback, useMemo, useRef, useState } from 'react';
import {
  SelectField,
  SelectFieldDataItem,
  SelectFieldDataItemComplex,
} from '../select-field';
import { Typography } from '@/ui/components/typography';
import { Button } from '@/ui/components/button';
import { ArrowDownIcon } from '@/ui/icons/arrow-down';
import { useDropdownDismiss } from '@/ui/utils';
import { useMountTransition } from '@/ui/utils/useMountTransition';
import { langSwitcherClasses as classes } from './class-names';

export type LangSwitcherProps = {
  region: {
    value: string;
    label: string;
  };
  lang: {
    value: string;
    label: string;
  };
  dataRegions: SelectFieldDataItemComplex[];
  dataLanguages: SelectFieldDataItemComplex[];
  onChange: ({ lang, region }: { lang: string; region: string }) => void;
};

const LangSwitcherComponent: React.FC<LangSwitcherProps> = ({
  lang,
  region,
  dataRegions,
  dataLanguages,
  onChange,
}) => {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const currentRegion = useMemo(
    () =>
      dataRegions.find(
        (item) => typeof item === 'object' && item.value === region.value,
      ),
    [dataRegions, region],
  );
  const currentLanguage = useMemo(
    () =>
      dataLanguages.find(
        (item) => typeof item === 'object' && item.value === lang.value,
      ),
    [dataLanguages, lang],
  );

  const handleToggle = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  const handleChange = useCallback(
    (e: SelectFieldDataItem, type: 'lang' | 'region') => {
      if (typeof e === 'object' && e.value) {
        onChange({
          lang: type === 'lang' ? e.value : lang.value,
          region: type === 'region' ? e.value : region.value,
        });
      }
    },
    [onChange, lang.value, region.value],
  );

  const handleLangChange = useCallback(
    (item: SelectFieldDataItem) => handleChange(item, 'lang'),
    [handleChange],
  );

  const handleRegionChange = useCallback(
    (item: SelectFieldDataItem) => handleChange(item, 'region'),
    [handleChange],
  );

  // The document and the window are listened to only while the dropdown is
  // open. A click (not mousedown) is used: options of the inner selects are
  // rendered in a portal, and their click must land before this closes.
  useDropdownDismiss(dropdownRef, handleClose, isOpen, {
    outsideEvent: 'click',
    closeOnScroll: true,
  });

  const listRef = useRef<HTMLDivElement>(null);
  const { isMounted, style } = useMountTransition(listRef, isOpen, {
    from: { opacity: 0, transform: 'scale(0)' },
    enter: { opacity: 1, transform: 'scale(1)' },
    leave: { opacity: 0, transform: 'scale(0.999)' },
    duration: 150,
  });

  return (
    <div
      className={classes.root}
      ref={dropdownRef}
    >
      <Button
        variant="text"
        className={classes.button}
        onClick={handleToggle}
        disableHoverColor
        endIcon={
          <ArrowDownIcon
            className={
              isOpen ? `${classes.icon} ${classes['icon-open']}` : classes.icon
            }
          />
        }
      >
        <Typography
          variant="body-m-semibold"
          className={classes.item}
        >
          {typeof currentRegion === 'object' && currentRegion.icon}
          {'/ '}
          {typeof currentLanguage === 'object' && currentLanguage.value}
        </Typography>
      </Button>
      {isMounted && (
        <div
          ref={listRef}
          className={classes.list}
          style={style}
        >
          <Typography
            variant="body-s-medium"
            className={classes.label}
          >
            {lang.label}
          </Typography>
          <SelectField
            className={classes.input}
            contentHeight="fit-content"
            compactWidth
            onOptionClick={handleLangChange}
            value={currentLanguage}
            data={dataLanguages}
            dataTest="lang-select"
          />
          <Typography
            variant="body-s-medium"
            className={classes.label}
          >
            {region.label}
          </Typography>
          <SelectField
            className={classes.input}
            contentHeight="fit-content"
            compactWidth
            onOptionClick={handleRegionChange}
            value={currentRegion}
            data={dataRegions}
            dataTest="region-select"
          />
        </div>
      )}
    </div>
  );
};

export const LangSwitcher = memo(LangSwitcherComponent);
