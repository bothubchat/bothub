// The CSS of Typography and Icon first: the title, the description and the
// subtitle are Typography elements, the arrows icons with the classes of
// this module, as the styled(…) parts were. Their modules, not the
// components: a bundler keeps a bare import only of a file with side
// effects, and the package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import '@/ui/components/icon/styles.module.scss';
import React, { useEffect, useState, useRef } from 'react';
import { animated, useTransition } from '@react-spring/web';
import { TFirstLevelItem, TMenuItem } from '../../types';
import { MultiLevelMenuFirstLevelItem } from '../../multi-level-menu-first-level';
import { getMultiLevelMenuSecondLevelArrowRight45ClassName } from '../../class-names';
import { IconProvider } from '@/ui/components/icon';
import { Typography } from '@/ui/components/typography';
import { ArrowDownIcon, ArrowNarrowRightIcon } from '@/ui/icons';
import classes from './styles.module.scss';

const secondLevelArrowClassName = `${getMultiLevelMenuSecondLevelArrowRight45ClassName(false)} ${classes['second-level-arrow']}`;

interface IMultiLevelMenuAccordion {
  menuItem: TMenuItem;
  accordionIndex: number;
  openAccordion: boolean;
  handleAccordionToggle: () => void;
  handleCloseAccordion: () => void;
}

export const MultiLevelMenuAccordion: React.FC<IMultiLevelMenuAccordion> = ({
  menuItem,
  accordionIndex,
  openAccordion,
  handleCloseAccordion,
  handleAccordionToggle,
}) => {
  const [selectedItem, setSelectedItem] = useState<TFirstLevelItem | undefined>(
    menuItem.children?.[0]?.children ? menuItem.children[0] : undefined,
  );

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    },
    [],
  );

  const handleMouseEnter = (item: TFirstLevelItem, index: number) => {
    setSelectedItem(undefined);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = setTimeout(() => {
      setSelectedItem({ ...item, index });
    }, 200);
  };

  const dropdownTransition = useTransition(openAccordion, {
    from: { opacity: 0, height: 0, transform: 'translateY(-30px)' },
    enter: { opacity: 1, height: 'auto', transform: 'translateY(0)' },
    leave: { opacity: 0, height: 'auto', transform: 'translateY(-10px)' },
    config: { duration: 200 },
  });

  const secondLevelTransition = useTransition(selectedItem, {
    from: { opacity: 0, height: 0, transform: 'translateY(-10px)' },
    enter: { opacity: 1, height: 'auto', transform: 'translateY(0)' },
    leave: { opacity: 0, height: 0, transform: 'translateY(-10px)' },
    config: { duration: 100 },
  });

  // Two columns for the second item of the first accordion. With an even
  // count of items, the last row has no border under it.
  const twoColumns =
    accordionIndex === 0 && !!selectedItem && selectedItem.index === 1;
  const secondLevelLiClassName =
    twoColumns && (selectedItem?.children?.length ?? 0) % 2 === 0
      ? `${classes['second-level-li']} ${classes['second-level-li-even-2']}`
      : classes['second-level-li'];

  return (
    <li
      className={classes.li}
      data-test={menuItem.accordion_title}
    >
      {/* eslint-disable-next-line react/button-has-type -- no type, as the styled button had */}
      <button
        className={
          openAccordion
            ? `${classes.header} ${classes['header-active']}`
            : classes.header
        }
        onClick={handleAccordionToggle}
      >
        <Typography
          variant="body-l-semibold"
          className={
            openAccordion
              ? `${classes.title} ${classes['title-open']}`
              : classes.title
          }
        >
          {menuItem.accordion_title}
        </Typography>
        <ArrowDownIcon
          className={
            openAccordion
              ? `${classes['arrow-down-icon']} ${classes['arrow-down-icon-open']}`
              : classes['arrow-down-icon']
          }
        />
      </button>
      {dropdownTransition(
        (style, item) =>
          item && (
            <animated.div
              className={classes['first-level-wrapper']}
              style={style}
            >
              <ul className={classes['first-level-ul']}>
                {menuItem.children &&
                  menuItem.children.map((item, indexItem) => (
                    <MultiLevelMenuFirstLevelItem
                      onMouseEnter={() => handleMouseEnter(item, indexItem)}
                      firstLevelItem={item}
                      key={indexItem}
                      selectedItemTitle={selectedItem?.title}
                      linkIcon_hidden={menuItem.linkIcon_hidden}
                    />
                  ))}
              </ul>
              {secondLevelTransition(
                (style, item) =>
                  item && (
                    <animated.div
                      className={classes['second-level-wrapper']}
                      style={style}
                    >
                      <div
                        className={
                          twoColumns
                            ? `${classes['second-level-content-wrapper']} ${classes['second-level-content-wrapper-columns-2']}`
                            : classes['second-level-content-wrapper']
                        }
                      >
                        {selectedItem &&
                          selectedItem.children &&
                          selectedItem.children.map(
                            (childrenItem, indexChildrenItem) => (
                              <li
                                className={secondLevelLiClassName}
                                key={indexChildrenItem}
                                data-test={childrenItem.title}
                              >
                                <div
                                  className={classes['second-level-li-hover']}
                                  onClick={handleCloseAccordion}
                                >
                                  {/* The link covers the whole item, as before. */}
                                  {/* eslint-disable-next-line jsx-a11y/anchor-has-content, jsx-a11y/control-has-associated-label */}
                                  <a
                                    className={
                                      classes['second-level-card-link']
                                    }
                                    onClick={childrenItem.onClick}
                                    href={childrenItem.path}
                                  />
                                  <div
                                    className={classes['second-level-header']}
                                  >
                                    <div
                                      className={
                                        classes['second-level-header-wrapper']
                                      }
                                    >
                                      <div
                                        className={
                                          classes['second-level-header-content']
                                        }
                                      >
                                        <IconProvider size={18}>
                                          {childrenItem.icon
                                            ? React.createElement(
                                                childrenItem.icon,
                                              )
                                            : ''}
                                        </IconProvider>
                                        <Typography variant="body-m-medium">
                                          {childrenItem.title}
                                        </Typography>
                                        <Typography
                                          variant="body-m-regular"
                                          className={
                                            classes['second-level-sub-title']
                                          }
                                        >
                                          {childrenItem.sub_title}
                                        </Typography>
                                      </div>
                                      <ArrowNarrowRightIcon
                                        size={30}
                                        className={secondLevelArrowClassName}
                                      />
                                    </div>
                                    {childrenItem.description && (
                                      <Typography
                                        variant="body-m-regular"
                                        className={
                                          classes['second-level-description']
                                        }
                                      >
                                        {childrenItem.description}
                                      </Typography>
                                    )}
                                  </div>
                                </div>
                              </li>
                            ),
                          )}
                      </div>
                    </animated.div>
                  ),
              )}
            </animated.div>
          ),
      )}
    </li>
  );
};
