import React, { useCallback } from 'react';
import { useMessage } from '@/ui/components/message/context';
import { MessageVariant } from '@/ui/components/message/types';
import { CheckLineIcon } from '@/ui/icons/check-line';
import { CopyLineIcon } from '@/ui/icons/copy-line';
import { useCopiedState } from '@/ui/utils/useCopiedState';
import { getMessageCodeCopyClassName } from './class-names';

export interface MessageMultilineCodeCopyButtonProps {
  code: string;
  messageVariant: MessageVariant;
  messageColor: string;
}

export const MessageMultilineCodeCopyButton: React.FC<
  MessageMultilineCodeCopyButtonProps
> = ({ code, messageVariant, messageColor }) => {
  const { onCodeCopy } = useMessage();

  const { copied: isCopied, markCopied } = useCopiedState(1000);

  const handleClick = useCallback(() => {
    if (isCopied) {
      return;
    }

    markCopied();
    if (typeof code === 'string') {
      onCodeCopy?.(code);
    }
  }, [isCopied, code, onCodeCopy, markCopied]);

  return (
    <button
      type="button"
      className={getMessageCodeCopyClassName(
        messageVariant,
        messageColor,
        isCopied,
      )}
      onClick={handleClick}
    >
      {!isCopied && <CopyLineIcon size={16} />}
      {isCopied && <CheckLineIcon size={16} />}
    </button>
  );
};
