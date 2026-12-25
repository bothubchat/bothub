import React from 'react';
import { Scrollbar } from '@/ui/components/scrollbar';
import { Typography } from '@/ui/components/typography';
import { BlockVariant } from './types';
import {
  blockClasses,
  getBlockBodyClassName,
  getBlockBodyContentClassName,
  getBlockClassName,
  getBlockHeadClassName,
} from './class-names';
import { blockBodyScrollShadows } from './scroll-shadows';

export interface BlockProps extends React.PropsWithChildren {
  className?: string;
  title?: string;
  toolbar?: React.ReactNode;
  background?: React.ReactNode;
  fullHeight?: boolean;
  variant?: BlockVariant;
}

/**
 * A dashboard panel: an optional head with the title and a toolbar, and a
 * scrollable body. Styled with an SCSS module.
 */
export const Block: React.FC<BlockProps> = ({
  className,
  title,
  toolbar,
  background,
  variant = 'rounded',
  fullHeight = false,
  children,
}) => {
  const isHead = !!title;
  const isToolbar = !!toolbar;
  const classNames = getBlockClassName(variant);

  return (
    <div className={className ? `${classNames} ${className}` : classNames}>
      {isHead && (
        <div className={getBlockHeadClassName(isToolbar)}>
          {title && (
            <Typography
              component="h2"
              variant="body-xl-semibold"
            >
              {title}
            </Typography>
          )}
          {toolbar}
        </div>
      )}
      <div className={getBlockBodyClassName(isHead)}>
        {background}
        <Scrollbar
          variant="secondary"
          scrollShadows={blockBodyScrollShadows}
          className={blockClasses['body-scrollbar']}
        >
          <div className={getBlockBodyContentClassName(isHead, fullHeight)}>
            {children}
          </div>
        </Scrollbar>
      </div>
    </div>
  );
};

export * from './types';
export * from './styled';
