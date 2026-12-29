import React, { useCallback } from 'react';
import { useCopiedState } from '@/ui/utils/useCopiedState';
import { useTheme } from '@/ui/theme';
import { IconProvider } from '@/ui/components/icon';
import { Typography } from '@/ui/components/typography';
import { Skeleton } from '@/ui/components/skeleton';
import { CheckSmallIcon } from '@/ui/icons/check-small';
import { CopyIcon } from '@/ui/icons/copy';
import { TrashIcon } from '@/ui/icons/trash';
import {
  developerKeyClasses as classes,
  getDeveloperKeyClassName,
  getDeveloperKeyDeleteButtonClassName,
} from './class-names';

export type DeveloperKeyCopyEventHandler = (key: string) => unknown;
export type DeveloperKeyDeleteEventHandler = (key: string | null) => unknown;

export interface DeveloperKeyProps {
  id: string;
  className?: string;
  tabIndex?: number;
  label?: string;
  children?: string;
  skeleton?: boolean;
  onCopy?: DeveloperKeyCopyEventHandler;
  onDelete?: DeveloperKeyDeleteEventHandler;
}

/**
 * An API key that is copied on click, with an optional delete button.
 * Styled with an SCSS module; `className` goes to the box with the key.
 */
export const DeveloperKey: React.FC<DeveloperKeyProps> = ({
  id,
  className,
  tabIndex = 0,
  skeleton = false,
  label,
  children,
  onCopy,
  onDelete,
}) => {
  const theme = useTheme();

  const { copied: isCopied, markCopied, resetCopied } = useCopiedState();

  const handleBlur = resetCopied;

  const handleClick = useCallback(() => {
    if (skeleton || isCopied) {
      return;
    }

    if (typeof children === 'string') {
      onCopy?.(children);
    }

    markCopied();
  }, [skeleton, isCopied, children, onCopy, markCopied]);

  const handleDelete = useCallback(() => {
    if (skeleton) {
      return;
    }
    onDelete?.(id);
  }, [skeleton, id, onDelete]);

  const keyClassName = getDeveloperKeyClassName(skeleton);
  const Icon = isCopied ? CheckSmallIcon : CopyIcon;

  return (
    <IconProvider>
      <div className={classes.root}>
        {label && <Typography variant="body-m-regular">{label}</Typography>}
        <div className={classes.content}>
          <div
            className={
              className ? `${keyClassName} ${className}` : keyClassName
            }
            tabIndex={tabIndex}
            onBlur={handleBlur}
            onClick={handleClick}
          >
            <Typography
              variant="body-m-medium"
              className={classes.value}
            >
              {skeleton ? <Skeleton fullWidth /> : children}
            </Typography>
            <Icon
              size={18}
              fill={
                isCopied
                  ? theme.colors.accent.primaryLight
                  : theme.colors.grayScale.gray1
              }
            />
          </div>
          {onDelete && (
            // No type, like the former styled button: a submit button.
            // eslint-disable-next-line react/button-has-type
            <button
              className={getDeveloperKeyDeleteButtonClassName(skeleton)}
              onClick={handleDelete}
            >
              <TrashIcon size={20} />
            </button>
          )}
        </div>
      </div>
    </IconProvider>
  );
};

export * from './list';
