import React, { useCallback } from 'react';
import { useCopiedState } from '@/ui/utils/useCopiedState';
import { IconProvider } from '@/ui/components/icon';
import { Typography } from '@/ui/components/typography';
import { useTheme } from '@/ui/theme';
import { CheckSmallIcon } from '@/ui/icons/check-small';
import { CopyIcon } from '@/ui/icons/copy';
import { referralCardLinkClasses as classes } from './class-names';

export type ReferralCardLinkCopyEventHandler = (link: string) => unknown;

export interface ReferralCardLinkProps {
  className?: string;
  tabIndex?: number;
  children: string;
  onCopy?: ReferralCardLinkCopyEventHandler;
}

/** A referral link, copied on click. Styled with an SCSS module. */
export const ReferralCardLink: React.FC<ReferralCardLinkProps> = ({
  className,
  tabIndex = 0,
  children,
  onCopy,
}) => {
  const theme = useTheme();

  const { copied: isCopied, markCopied, resetCopied } = useCopiedState();

  const handleBlur = resetCopied;

  const handleClick = useCallback(() => {
    if (isCopied) {
      return;
    }

    onCopy?.(children);
    markCopied();
  }, [isCopied, children, onCopy, markCopied]);

  const LinkIcon = isCopied ? CheckSmallIcon : CopyIcon;

  return (
    <IconProvider
      size={18}
      fill={theme.colors.accent.primary}
    >
      <div
        className={className ? `${classes.root} ${className}` : classes.root}
        tabIndex={tabIndex}
        onBlur={handleBlur}
        onClick={handleClick}
      >
        <Typography
          variant="body-m-medium"
          className={classes.text}
        >
          {children}
        </Typography>
        <LinkIcon className={classes.icon} />
      </div>
    </IconProvider>
  );
};
