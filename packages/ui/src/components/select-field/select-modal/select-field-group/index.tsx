import {
  PropsWithChildren,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { SelectFieldSize } from '../../types';
import classes from './styles.module.scss';

type SelectFieldGroupProps = {
  scrollTop: number;
  onScrollTopChange: (value: number) => void;
  size: SelectFieldSize;
  disableScrollbar: boolean;
  followContentHeight: boolean;
} & PropsWithChildren;

const maxHeightClassNames: Partial<Record<SelectFieldSize, string>> = {
  small: classes['max-height-small'],
  md: classes['max-height-md'],
  large: classes['max-height-large'],
};

const getContentClassName = (
  size: SelectFieldSize,
  disableScrollbar: boolean,
  followContentHeight: boolean,
): string => {
  if (disableScrollbar) {
    return classes.content;
  }

  const maxHeightClassName = followContentHeight
    ? classes['follow-content-height']
    : maxHeightClassNames[size];

  return [classes.content, classes.scrollbar, maxHeightClassName]
    .filter(Boolean)
    .join(' ');
};

const topShadowClassName = `${classes.shadow} ${classes['shadow-top']}`;
const bottomShadowClassName = `${classes.shadow} ${classes['shadow-bottom']}`;

const getShadowClassName = (className: string, show: boolean): string =>
  show ? className : `${className} ${classes['shadow-hidden']}`;

export const SelectFieldGroup = ({
  scrollTop,
  onScrollTopChange,
  size,
  disableScrollbar,
  followContentHeight,
  children,
}: SelectFieldGroupProps) => {
  const [showTopShadow, setShowTopShadow] = useState(false);
  const [showBottomShadow, setShowBottomShadow] = useState(false);

  const contentRef = useRef<HTMLDivElement>(null);

  const handleShadowsDisplay = useCallback(() => {
    const el = contentRef.current;

    if (el) {
      const { scrollTop, clientHeight, scrollHeight } = el;

      setShowTopShadow(scrollTop > 1);

      setShowBottomShadow(
        Math.floor(scrollHeight - scrollTop - clientHeight) > 1,
      );

      onScrollTopChange(scrollTop);
    }
    // The element may be mounted again: subscribe to the new one
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contentRef.current, onScrollTopChange]);

  useEffect(() => {
    const el = contentRef.current;

    if (!el) return;

    el.scrollTop = scrollTop;

    const onResize = new ResizeObserver(() => {
      handleShadowsDisplay();
    });

    onResize.observe(el);

    handleShadowsDisplay();

    el.addEventListener('scroll', handleShadowsDisplay);

    return () => {
      onResize.disconnect();
      el.removeEventListener('scroll', handleShadowsDisplay);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contentRef.current, scrollTop]);

  return (
    <div className={classes.root}>
      <div className={getShadowClassName(topShadowClassName, showTopShadow)} />
      <div
        ref={contentRef}
        className={getContentClassName(
          size,
          disableScrollbar,
          followContentHeight,
        )}
      >
        {children}
      </div>
      <div
        className={getShadowClassName(bottomShadowClassName, showBottomShadow)}
      />
    </div>
  );
};
