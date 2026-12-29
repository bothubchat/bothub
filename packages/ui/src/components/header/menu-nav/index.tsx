// The CSS of Typography and Icon first: the label and the texts are
// Typography elements, the arrows icons with the classes of this module, as
// the styled(…) parts were. Their modules, not the components: a bundler
// keeps a bare import only of a file with side effects, and the package
// marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import '@/ui/components/icon/styles.module.scss';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { animated, SpringValue, useSpring } from '@react-spring/web';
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

  const [springsChildContent, animationChildContent] = useSpring(() => ({
    from: { opacity: 0, transform: 'translateX(-50px)' },
  }));

  const startAnimation = useCallback(
    (side: 'left' | 'right') => {
      animationChildContent.start({
        from: {
          opacity: 0,
          transform: side === 'left' ? 'translateX(-50px)' : 'translateX(50px)',
        },
        to: {
          opacity: 1,
          transform: 'translateX(0%)',
        },
      });
    },
    [animationChildContent],
  );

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
          if (prevIndex !== -1 && nextIndex < prevIndex) {
            startAnimation('right');
          } else {
            startAnimation('left');
          }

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
    [items, parent, startAnimation, clearTimeouts],
  );

  const handleMouseEnterChild = useCallback(
    (item: MenuItemChild | (MenuItem & MenuItemCollapse)) => {
      clearTimeouts();
      setChild(item);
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
                  springsChildContent={springsChildContent}
                />
                <HeaderCollapseSubMenu
                  springsChildContent={springsChildContent}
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
            springsChildContent={springsChildContent}
          />
          <HeaderCollapseSubMenu
            springsChildContent={springsChildContent}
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
    <animated.div
      className={classes['content-child-list']}
      onPointerUp={handleMouseEnterContent}
      onMouseEnter={handleMouseEnterContent}
    >
      {child.children}
    </animated.div>
  );

const HeaderCollapseSubMenu: React.FC<{
  parent: MenuItems | null;
  child?: MenuItemChild | (MenuItem & MenuItemCollapse) | null;
  handleMouseEnterContent: () => void;
  springsChildContent: {
    opacity: SpringValue<number>;
    transform: SpringValue<string>;
  };
}> = ({ parent, child, handleMouseEnterContent, springsChildContent }) =>
  parent !== null &&
  child !== null &&
  child?.type === 'collapse' &&
  !!child?.children?.length && (
    <HeaderCollapseSubMenuList
      columns={child?.columns}
      style={springsChildContent}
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
              // eslint-disable-next-line react/button-has-type -- no type, as the styled button had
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
    </HeaderCollapseSubMenuList>
  );

/** The list of a collapse item, with the columns it asks for. */
const HeaderCollapseSubMenuList: React.FC<
  React.ComponentProps<typeof animated.div> & { columns?: number }
> = ({ columns, style, ...props }) => {
  const { className, style: columnsStyle } = getChildListColumns(columns);

  return (
    <animated.div
      {...props}
      className={className}
      style={columnsStyle ? { ...style, ...columnsStyle } : style}
    />
  );
};

const HeaderFirstLevelSubMenu: React.FC<{
  parent: MenuItems | null;
  child?: MenuItemChild | (MenuItem & MenuItemCollapse) | null;
  handleMouseEnterChild: (
    item: MenuItemChild | (MenuItem & MenuItemCollapse),
  ) => void;
  springsChildContent: {
    opacity: SpringValue<number>;
    transform: SpringValue<string>;
  };
}> = ({ parent, child, handleMouseEnterChild, springsChildContent }) =>
  !!parent?.children?.length && (
    <animated.div
      className={classes['content-list']}
      style={springsChildContent}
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
    </animated.div>
  );

export * from './config';
