import React, { useEffect, useRef, useState } from 'react';
import {
  Scrollbar,
  ScrollbarShadow,
  ScrollbarShadowsProps,
} from '@/ui/components/scrollbar';
import { Typography } from '@/ui/components/typography';
// The CSS of Typography first: the label class overrides its color at the
// same specificity. Its module, not the component: a bundler keeps a bare
// import only of a file with side effects, and the package marks the
// compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import classes from './styles.module.scss';

type MenuTab = {
  label: string;
  value: string;
};

interface MenuTabsProps {
  tabs: MenuTab[];
  defaultTab?: string;
  onChangeValue?: (value: string) => void;
}

// One object for every MenuTabs, so that the Scrollbar context doesn't
// change when it rerenders. The color is set by the CSS of the root.
const scrollShadows: ScrollbarShadowsProps = {
  color: 'var(--bothub-menu-tabs-shadow-color)',
  left: <ScrollbarShadow side="left" />,
  right: <ScrollbarShadow side="right" />,
};

const activeItemClassName = `${classes.item} ${classes['item-active']}`;
const inactiveItemClassName = `${classes.item} ${classes['item-inactive']}`;

/**
 * Tabs in a row with a line under the selected one, scrolled horizontally
 * when they don't fit. Styled with an SCSS module.
 */
export const MenuTabs: React.FC<MenuTabsProps> = ({
  tabs,
  defaultTab,
  onChangeValue,
}) => {
  const [selectedTab, setTabs] = useState<string>(
    defaultTab || tabs[0]?.value || '',
  );
  const refTabLine = useRef<HTMLDivElement>(null);
  const refTabs = useRef<HTMLDivElement>(null);

  const handleClick = (tab: string) => {
    setTabs(tab);
    onChangeValue?.(tab);
  };

  const handleKeyDown = (event: React.KeyboardEvent, tab: string) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleClick(tab);
    }
  };

  const selectedIndex = tabs.findIndex(({ value }) => value === selectedTab);

  useEffect(() => {
    const tabLine = refTabLine.current;
    const tabsContent = refTabs.current;
    if (!tabLine || !tabsContent) {
      return;
    }

    const updateTabLine = () => {
      const childTab = tabsContent.children[selectedIndex];
      if (childTab) {
        const parentTabRect = tabsContent.getBoundingClientRect();
        const childTabRect = childTab.getBoundingClientRect();
        const x = childTabRect.left - parentTabRect.left;
        tabLine.style.width = `${childTabRect.width}px`;
        tabLine.style.transform = `translateX(${x}px)`;
      }
    };

    updateTabLine();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateTabLine);
      return () => {
        window.removeEventListener('resize', updateTabLine);
      };
    }

    // Tab positions only change when the tabs themselves resize
    const observer = new ResizeObserver(updateTabLine);
    observer.observe(tabsContent);
    return () => {
      observer.disconnect();
    };
  }, [selectedIndex, tabs.length]);

  return (
    <div className={classes.root}>
      <div className={classes.list}>
        <Scrollbar
          variant="secondary"
          isHorizontalScrollbar
          scrollShadows={scrollShadows}
          className={classes.scrollbar}
        >
          <div
            ref={refTabs}
            role="tablist"
            className={classes.content}
          >
            {tabs.map(({ label, value }) => (
              <div
                className={
                  value === selectedTab
                    ? activeItemClassName
                    : inactiveItemClassName
                }
                key={value}
                role="tab"
                tabIndex={0}
                aria-selected={value === selectedTab}
                onClick={() => handleClick(value)}
                onKeyDown={(event) => handleKeyDown(event, value)}
              >
                <Typography
                  variant="body-l-medium"
                  className={classes.text}
                >
                  {label}
                </Typography>
              </div>
            ))}
            <div
              ref={refTabLine}
              className={classes.line}
            />
          </div>
        </Scrollbar>
      </div>
    </div>
  );
};
