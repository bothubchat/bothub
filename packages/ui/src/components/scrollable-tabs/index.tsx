import React, { useEffect, useState } from 'react';
import { Slider } from '../slider';
import { Typography } from '../typography';
import { ScrollableTabsProps, Variant } from './types';
import classes from './styles.module.scss';

// The classes of the background (`:before`) by the variant and selection.
const backgroundClassNames: Record<Variant, [idle: string, selected: string]> =
  {
    primary: [classes['primary-idle'], classes['primary-selected']],
    secondary: [classes['secondary-idle'], classes['secondary-selected']],
  };

// The classes of a tab, as ScrollableTabsTab rendered them.
const getTabClassName = (
  variant: Variant,
  selected: boolean,
  fullWidth: boolean,
): string =>
  [
    classes.tab,
    fullWidth && classes['tab-full-width'],
    classes[variant],
    backgroundClassNames[variant][selected ? 1 : 0],
  ]
    .filter(Boolean)
    .join(' ');

/**
 * Tabs with icons in a row: in a Slider, or sharing the width with
 * `fullWidth`. Styled with an SCSS module.
 */
export const ScrollableTabs = ({
  tabs,
  variant = 'primary',
  component = 'a',
  selectedTab,
  defaultTabId,
  fullWidth,
  notNullable,
  onClick,
}: ScrollableTabsProps) => {
  const [selected, setSelected] = useState<string | null>(
    selectedTab || defaultTabId || null,
  );

  useEffect(() => {
    if (selectedTab) {
      setSelected(selectedTab);
    }
  }, [selectedTab]);

  const onTabChange = (id: string) => {
    const newValue = id === selected ? (notNullable ? id : null) : id;

    setSelected(newValue);
    onClick?.(newValue);
  };

  // The element the former styled tab rendered with `as`.
  const Component: React.ElementType = component;
  const tabsNode = tabs.map(({ id, label, icon, href }) => (
    <Component
      key={id}
      className={getTabClassName(variant, id === selected, !!fullWidth)}
      onClick={() => onTabChange(id)}
      href={component === 'a' ? href : undefined}
      {...(component === 'button'
        ? { type: 'button', 'aria-pressed': id === selected }
        : { 'aria-current': id === selected ? 'page' : undefined })}
      data-test={label}
    >
      {icon}
      <Typography
        variant={variant === 'primary' ? 'body-l-regular' : 'button-sm'}
      >
        {label}
      </Typography>
    </Component>
  ));

  return (
    <>
      {fullWidth ? (
        <div className={classes.list}>{tabsNode}</div>
      ) : (
        <Slider
          arrowsSize={variant === 'primary' ? 'md' : 'sm'}
          gap={variant === 'primary' ? 20 : 8}
        >
          {tabsNode}
        </Slider>
      )}
    </>
  );
};

export type { ITab, ScrollableTabsProps } from './types';
