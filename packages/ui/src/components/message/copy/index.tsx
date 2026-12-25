// The CSS of Button first: the class of the copied state overrides the
// cursor and the hover colors of its icons at the same specificity. Its
// module, not the component: a bundler keeps a bare import only of a file
// with side effects, and the package marks the compiled SCSS (`*.scss.js`)
// so.
import '@/ui/components/button/styles.module.scss';
import React, { useCallback, useState } from 'react';
import { Button } from '@/ui/components/button';
import type { MessageAction } from '../styled';
import { useMessage } from '../context';
import { CheckSmallIcon } from '@/ui/icons/check-small';
import { CopyIcon } from '@/ui/icons/copy';
import { useCopiedState } from '@/ui/utils/useCopiedState';
import classes from './styles.module.scss';

export type MessageCopyActionProps = React.ComponentProps<typeof MessageAction>;

export const MessageCopyAction: React.FC<MessageCopyActionProps> = ({
  className,
  ...props
}) => {
  const { onCopy } = useMessage();

  const [isFocus, setIsFocus] = useState(false);
  const { copied: isCopied, markCopied, resetCopied } = useCopiedState();

  const handleClick = useCallback(() => {
    if (isCopied) {
      return;
    }

    onCopy?.();

    setIsFocus(true);
    markCopied();
  }, [isCopied, onCopy, markCopied]);

  const handleBlur = useCallback(() => {
    setIsFocus(false);
    resetCopied();
  }, [resetCopied]);

  return (
    // A MessageAction: the variant and the icon size are fixed.
    <Button
      {...props}
      variant="text"
      iconSize={18}
      className={[isFocus && classes.copied, className]
        .filter(Boolean)
        .join(' ')}
      onBlur={handleBlur}
      onClick={handleClick}
    >
      {!isFocus && <CopyIcon />}
      {isFocus && <CheckSmallIcon />}
    </Button>
  );
};
