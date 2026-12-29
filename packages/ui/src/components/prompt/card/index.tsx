import React, { useCallback, useState } from 'react';
import { useCopiedState } from '@/ui/utils/useCopiedState';
import { IconProvider } from '@/ui/components/icon';
import { Typography } from '@/ui/components/typography';
import { useTheme } from '@/ui/theme';
import { CheckSmallIcon } from '@/ui/icons/check-small';
import { CopyIcon } from '@/ui/icons/copy';
import classes from './styles.module.scss';

export type PromptCardCopyEventHandler = (prompt: string) => unknown;

export interface PromptCardProps {
  className?: string;
  tabIndex?: number;
  children: string;
  onCopy?: PromptCardCopyEventHandler;
}

/**
 * A prompt that is copied on click. Styled with an SCSS module.
 */
export const PromptCard: React.FC<PromptCardProps> = ({
  className,
  tabIndex = 0,
  children,
  onCopy,
}) => {
  const { copied: isCopied, markCopied, resetCopied } = useCopiedState();
  const [isFocus, setIsFocus] = useState(false);
  const theme = useTheme();

  const handleFocus = useCallback(() => {
    setIsFocus(true);
  }, []);

  const handleBlur = useCallback(() => {
    setIsFocus(false);
    resetCopied();
  }, [resetCopied]);

  const handleClick = useCallback(() => {
    if (isCopied) {
      return;
    }

    onCopy?.(children);
    markCopied();
  }, [onCopy, children, isCopied, markCopied]);

  const Icon = isCopied ? CheckSmallIcon : CopyIcon;

  return (
    <div
      className={className ? `${classes.root} ${className}` : classes.root}
      tabIndex={tabIndex}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onClick={handleClick}
    >
      <div className={classes.content}>
        <IconProvider
          size={24}
          fill={
            isFocus ? theme.colors.accent.primaryLight : theme.colors.base.white
          }
        >
          <Icon />
        </IconProvider>
        <Typography variant="body-m-regular">{children}</Typography>
      </div>
    </div>
  );
};
