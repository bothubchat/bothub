import React from 'react';
import { Typography } from '@/ui/components/typography';
import { getTabClassName, getTabTextClassName } from './class-names';

export interface TabProps extends React.PropsWithChildren {
  className?: string;
  active?: boolean;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
}

/**
 * A toggle button of a group of tabs. Styled with an SCSS module: the
 * classes come with the package CSS.
 */
export const Tab: React.FC<TabProps> = ({
  className,
  active = false,
  children,
  onClick,
}) => {
  const classNames = getTabClassName(active);

  return (
    <button
      type="button"
      className={className ? `${classNames} ${className}` : classNames}
      aria-pressed={active}
      onClick={onClick}
    >
      {typeof children !== 'string' && children}
      {typeof children === 'string' && (
        <Typography
          variant="body-m-semibold"
          className={getTabTextClassName(active)}
        >
          {children}
        </Typography>
      )}
    </button>
  );
};

export * from './styled';
export * from './list';
