// The CSS of Typography and Icon first: the label and the texts are
// Typography elements, the arrows icons with the classes of this module.
// Their modules, not the components: a bundler keeps a bare import only of a
// file with side effects, and the package marks the compiled SCSS
// (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import '@/ui/components/icon/styles.module.scss';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MenuItem, MenuItemChild, MenuItemCollapse, MenuItems } from './config';
import { IconProvider } from '@/ui/components/icon';
import { Divider } from '@/ui/components/divider';
import { Typography } from '@/ui/components/typography';
import { ArrowDownIcon, ArrowNarrowDownIcon } from '@/ui/icons';
import classes from './styles.module.scss';

const itemArrowIcon = (
  <ArrowNarrowDownIcon
    fill="#fff"
    size={18}
    className={classes['item-arrow-icon']}
  />
);

type SlideSide = 'left' | 'right';

const columnsProperty = '--bothub-header-menu-nav-columns';

/** The class of a child list with `columns`, and its count if no class has it. */
const getChildListColumns = (
  columns = 1,
): { className: string; style?: React.CSSProperties } => {
  if (columns === 2) {
    return {
      className: `${classes['content-child-list']} ${classes['content-child-list-columns-2']}`,
    };
  }
  if (columns > 1) {
    return {
      className: `${classes['content-child-list']} ${classes['content-child-list-columns']}`,
      style: { [columnsProperty]: columns } as React.CSSProperties,
    };
  }
  return { className: classes['content-child-list'] };
};

export const HeaderMenuNav: React.FC<{
  items: MenuItems[];
  isDesktop: boolean;
}> = ({ items, isDesktop }) => {
  const [parent, setParent] = useState<MenuItems | null>(null);
  const [child, setChild] = useState<
    MenuItemChild | (MenuItem & MenuItemCollapse) | null
  >(null);
  const closeTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Where the lists of a parent slide in from, until the pointer picks one of
  // its items: a list that comes later is there at once.
  const [slide, setSlide] = useState<SlideSide | null>(null);

  const clearTimeouts = useCallback(() => {
    if (closeTimeout.current) {
      clearTimeout(closeTimeout.current);
      closeTimeout.current = null;
    }
    if (hoverTimeout.current) {
      clearTimeout(hoverTimeout.current);
      hoverTimeout.current = null;
    }
  }, []);

  useEffect(() => clearTimeouts, [clearTimeouts]);

  const handleClose = useCallback(() => {
    clearTimeouts();
    closeTimeout.current = setTimeout(() => {
      setParent(null);
      setChild(null);
    }, 300);
  }, [clearTimeouts]);

  const handleMouseEnterParent = useCallback(
    (id: string) => {
      clearTimeouts();

      hoverTimeout.current = setTimeout(() => {
        const prevIndex = items.findIndex((item) => item.id === parent?.id);
        const nextIndex = items.findIndex((item) => item.id === id);

        if (nextIndex !== -1 && prevIndex !== nextIndex) {
          setSlide(
            prevIndex !== -1 && nextIndex < prevIndex ? 'right' : 'left',
          );
          setParent(items[nextIndex]);

          if (
            items[nextIndex].children &&
            items[nextIndex].children.length > 0
          ) {
            setChild(items[nextIndex].children[0]);
          } else {
            setChild(null);
          }
        }
      }, 50);
    },
    [items, parent, clearTimeouts],
  );

  const handleMouseEnterChild = useCallback(
    (item: MenuItemChild | (MenuItem & MenuItemCollapse)) => {
      clearTimeouts();
      setChild(item);
      setSlide(null);
    },
    [clearTimeouts],
  );

  const handleMouseEnterContent = useCallback(() => {
    clearTimeouts();
  }, [clearTimeouts]);

  return (
    <div
      className={classes.root}
      onMouseLeave={handleClose}
    >
      <ul className={classes.list}>
        {items?.map((item) => (
          <li
            className={classes.item}
            key={item.id}
            onMouseEnter={() => handleMouseEnterParent(item.id)}
            onPointerDown={(e) => {
              e.stopPropagation();
              handleMouseEnterParent(item.id);
            }}
          >
            <Typography
              variant={isDesktop ? 'body-m-semibold' : 'body-l-semibold'}
              className={classes.label}
              data-test={item.label}
            >
              {item.label}
              {!isDesktop && item.children && item.children.length > 0 && (
                <ArrowDownIcon />
              )}
            </Typography>

            {!isDesktop && item.id === parent?.id && (
              <div
                className={classes['content-mobile']}
                key={item.id}
                onPointerUp={handleMouseEnterContent}
              >
                <HeaderFirstLevelSubMenu
                  parent={parent}
                  child={child}
                  handleMouseEnterChild={handleMouseEnterChild}
                  slide={slide}
                />
                <HeaderCollapseSubMenu
                  slide={slide}
                  child={child}
                  parent={parent}
                  handleMouseEnterContent={handleMouseEnterContent}
                />
                <HeaderLinkSubMenu
                  parent={parent}
                  child={child}
                  handleMouseEnterContent={handleMouseEnterContent}
                />
              </div>
            )}
          </li>
        ))}
      </ul>

      {isDesktop && (
        <div
          className={
            parent !== null
              ? `${classes.content} ${classes['content-open']}`
              : classes.content
          }
          onPointerUp={handleMouseEnterContent}
          onMouseEnter={handleMouseEnterContent}
        >
          <HeaderFirstLevelSubMenu
            parent={parent}
            child={child}
            handleMouseEnterChild={handleMouseEnterChild}
            slide={slide}
          />
          <HeaderCollapseSubMenu
            slide={slide}
            child={child}
            parent={parent}
            handleMouseEnterContent={handleMouseEnterContent}
          />
          <HeaderLinkSubMenu
            parent={parent}
            child={child}
            handleMouseEnterContent={handleMouseEnterContent}
          />
        </div>
      )}
    </div>
  );
};

const HeaderLinkSubMenu: React.FC<{
  parent: MenuItems | null;
  child?: MenuItemChild | (MenuItem & MenuItemCollapse) | null;
  handleMouseEnterContent?: () => void;
}> = ({ parent, child, handleMouseEnterContent }) =>
  parent !== null &&
  child !== null &&
  (child?.type === 'link' || child?.type === 'button') &&
  child?.children && (
    <div
      className={classes['content-child-list']}
      onPointerUp={handleMouseEnterContent}
      onMouseEnter={handleMouseEnterContent}
    >
      {child.children}
    </div>
  );

const HeaderCollapseSubMenu: React.FC<{
  parent: MenuItems | null;
  child?: MenuItemChild | (MenuItem & MenuItemCollapse) | null;
  handleMouseEnterContent: () => void;
  slide: SlideSide | null;
}> = ({ parent, child, handleMouseEnterContent, slide }) =>
  parent !== null &&
  child !== null &&
  child?.type === 'collapse' &&
  !!child?.children?.length && (
    <SlidingList
      key={parent.id}
      slide={slide}
      {...getChildListColumns(child?.columns)}
      onPointerUp={handleMouseEnterContent}
      onMouseEnter={handleMouseEnterContent}
    >
      {child.children.map((item, index) => {
        const linkClassName =
          child.height === 'fit'
            ? `${classes.link} ${classes['link-height-fit']}`
            : classes.link;

        switch (item.type) {
          case 'link':
            return (
              <a
                key={item.id}
                className={linkClassName}
                href={item.href}
                onMouseEnter={handleMouseEnterContent}
                onPointerUp={handleMouseEnterContent}
                data-test={item.label}
              >
                <div className={classes['main-link-container']}>
                  <IconProvider size={18}>{item.icon}</IconProvider>
                  <Typography
                    variant="body-m-regular"
                    className={classes['text-link']}
                  >
                    {item.label}
                  </Typography>
                  <div className={classes['item-bg-icon']}>{itemArrowIcon}</div>
                </div>
                {item.description && (
                  <Typography
                    variant="body-m-regular"
                    className={classes['text-description']}
                  >
                    {item.description}
                  </Typography>
                )}
              </a>
            );
          case 'button':
            return (
              // eslint-disable-next-line react/button-has-type -- no type: a submit button in a form
              <button
                key={item.id}
                className={linkClassName}
                onClick={item.onClick}
                onMouseEnter={handleMouseEnterContent}
                onPointerUp={handleMouseEnterContent}
                data-test={item.label}
              >
                <div className={classes['main-link-container']}>
                  <IconProvider size={18}>{item.icon}</IconProvider>
                  <Typography
                    variant="body-m-regular"
                    className={classes['text-link']}
                  >
                    {item.label}
                  </Typography>
                  <div className={classes['item-bg-icon']}>{itemArrowIcon}</div>
                </div>
                {item.description && (
                  <Typography
                    variant="body-m-regular"
                    className={classes['text-link']}
                  >
                    {item.description}
                  </Typography>
                )}
              </button>
            );
          case 'divider':
            return <Divider key={`child-divider-${index}`} />;
          default:
            return null;
        }
      })}
    </SlidingList>
  );

/**
 * A list of the open parent item. It slides in from the side it gets when it
 * is mounted, later ones don't restart it.
 */
const SlidingList: React.FC<
  React.ComponentProps<'div'> & { slide: SlideSide | null }
> = ({ slide, ...props }) => {
  const [side] = useState(slide);

  return (
    <div
      {...props}
      data-slide={side ?? undefined}
    />
  );
};

const HeaderFirstLevelSubMenu: React.FC<{
  parent: MenuItems | null;
  child?: MenuItemChild | (MenuItem & MenuItemCollapse) | null;
  handleMouseEnterChild: (
    item: MenuItemChild | (MenuItem & MenuItemCollapse),
  ) => void;
  slide: SlideSide | null;
}> = ({ parent, child, handleMouseEnterChild, slide }) =>
  !!parent?.children?.length && (
    <SlidingList
      key={parent.id}
      className={classes['content-list']}
      slide={slide}
    >
      {parent.children.map((item, index) => {
        if (item.type === 'divider') {
          return <Divider key={`divider-${index}`} />;
        }

        return (
          <a
            className={
              child?.type !== 'divider' && child?.id === item.id
                ? `${classes['main-link']} ${classes['main-link-active']}`
                : classes['main-link']
            }
            onMouseEnter={() => handleMouseEnterChild(item)}
            onPointerUp={() => handleMouseEnterChild(item)}
            key={item.id}
            {...(item.type === 'button' && { onClick: item.onClick })}
            {...(item.type === 'link' && { href: item.href })}
            data-test={item.label}
          >
            <div className={classes['main-link-container']}>
              <IconProvider size={18}>{item.icon}</IconProvider>
              <Typography
                variant="body-m-regular"
                className={classes['text-link']}
              >
                {item.label}
              </Typography>
              {item.type === 'collapse' && (
                <ArrowDownIcon className={classes['arrow-icon']} />
              )}
              {['link', 'button'].includes(item.type) && itemArrowIcon}
            </div>
          </a>
        );
      })}
    </SlidingList>
  );

export * from './config';
