// The CSS of Icon first: the arrows are icons with the classes of this
// module and of the multi-level menu, as the styled(…Icon) parts were. Its
// module, not the component: a bundler keeps a bare import only of a file
// with side effects, and the package marks the compiled SCSS (`*.scss.js`)
// so.
import '@/ui/components/icon/styles.module.scss';
import React from 'react';
import { IconProvider } from '@/ui/components/icon';
import { Typography } from '@/ui/components/typography';
import { ArrowDownIcon, ArrowNarrowRightIcon } from '@/ui/icons';
import { TFirstLevelItem } from '../../types';
import { getMultiLevelMenuArrowRight45ClassName } from '../../class-names';
import classes from './styles.module.scss';

interface IMultiLevelMenuFirstLevelItem {
  firstLevelItem: TFirstLevelItem;
  linkIcon_hidden?: boolean;
  onMouseEnter: () => void;
  selectedItemTitle?: string;
}
export const MultiLevelMenuFirstLevelItem: React.FC<
  IMultiLevelMenuFirstLevelItem
> = ({ firstLevelItem, linkIcon_hidden, onMouseEnter, selectedItemTitle }) => {
  const Header = firstLevelItem.children ? 'div' : 'a';

  return (
    <li
      className={
        firstLevelItem.children
          ? `${classes.li} ${classes['li-got-child']}`
          : classes.li
      }
      data-test={firstLevelItem.title}
    >
      <Header
        className={
          firstLevelItem.title === selectedItemTitle
            ? `${classes.header} ${classes['header-active']}`
            : classes.header
        }
        onMouseEnter={onMouseEnter}
        onClick={firstLevelItem.onClick}
        href={firstLevelItem.children ? undefined : firstLevelItem.path}
      >
        <div className={classes['header-content']}>
          <IconProvider size={18}>
            {firstLevelItem.icon
              ? React.createElement(firstLevelItem.icon)
              : ''}
          </IconProvider>
          <Typography variant="body-m-medium">
            {firstLevelItem.title}
          </Typography>
        </div>
        {firstLevelItem.children ? (
          <ArrowDownIcon className={classes['arrow-right']} />
        ) : (
          <ArrowNarrowRightIcon
            className={getMultiLevelMenuArrowRight45ClassName(
              !!linkIcon_hidden,
            )}
          />
        )}
      </Header>
    </li>
  );
};
