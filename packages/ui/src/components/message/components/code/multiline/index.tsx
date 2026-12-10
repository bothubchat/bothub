import React from 'react';
import {
  MessageMultilineCodeBody,
  MessageMultilineCodeFooter,
  MessageMultilineCodeHead,
  MessageMultilineCodeLanguage,
  MessageMultilineCodeStyled,
} from './styled';
import { Tooltip } from '@/ui/components/tooltip';
import { MessageMultilineCodeCopyButton } from './copy';
import { MessageMultilineCodeContent } from './content';
import { useMessage } from '../../../context';

export interface MessageMultilineCodeProps {
  className?: string;
  copyLabel?: string;
  children: string;
  onlyCode?: boolean;
}

export const MessageMultilineCode: React.FC<MessageMultilineCodeProps> = ({
  className,
  copyLabel,
  children,
  onlyCode = false,
}) => {
  const { variant, color } = useMessage();

  const classNameRegexp = /language-(\w+)/;
  const classNameMatch = classNameRegexp.exec(className || '');
  const languageName: string =
    className?.replace(classNameRegexp, '$1') ?? 'text';
  const codeClassName: string = classNameMatch ? classNameMatch[1] : '';

  // Одна и та же кнопка: в шапке и под кодом
  const copyButton = (
    <Tooltip
      variant="secondary"
      label={copyLabel}
    >
      <MessageMultilineCodeCopyButton
        code={children}
        messageVariant={variant}
        messageColor={color}
      />
    </Tooltip>
  );

  return (
    <MessageMultilineCodeStyled>
      {!onlyCode && (
        <MessageMultilineCodeHead
          $messageVariant={variant}
          $messageColor={color}
        >
          <MessageMultilineCodeLanguage
            $messageVariant={variant}
            $messageColor={color}
          >
            {languageName}
          </MessageMultilineCodeLanguage>
          {copyButton}
        </MessageMultilineCodeHead>
      )}
      <MessageMultilineCodeBody>
        <MessageMultilineCodeContent
          $messageColor={color}
          className={codeClassName}
        >
          {children}
        </MessageMultilineCodeContent>
      </MessageMultilineCodeBody>
      {!onlyCode && (
        <MessageMultilineCodeFooter
          $messageVariant={variant}
          $messageColor={color}
        >
          {copyButton}
        </MessageMultilineCodeFooter>
      )}
    </MessageMultilineCodeStyled>
  );
};

export * from './styled';
