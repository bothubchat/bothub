import React from 'react';
import { Tooltip } from '@/ui/components/tooltip';
import { Typography } from '@/ui/components/typography';
import { MessageMultilineCodeCopyButton } from './copy';
import { MessageMultilineCodeContent } from './content';
import { useMessage } from '../../../context';
import { getMessageColorStyle } from '../../class-names';
import {
  getMessageMultilineCodeFooterClassName,
  getMessageMultilineCodeHeadClassName,
  getMessageMultilineCodeLanguageClassName,
  messageMultilineCodeClasses as classes,
} from './class-names';

export interface MessageMultilineCodeProps {
  className?: string;
  copyLabel?: string;
  children: string;
  onlyCode?: boolean;
  /**
   * Highlights the code once it is within one screen of the window, not as
   * soon as it is mounted: a page with code far below doesn't load
   * highlight.js at the start. The code is plain text until then.
   */
  lazy?: boolean;
}

export const MessageMultilineCode: React.FC<MessageMultilineCodeProps> = ({
  className,
  copyLabel,
  children,
  onlyCode = false,
  lazy = false,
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
    <div
      className={classes.root}
      // A color without classes of its own: the parts inherit it.
      style={getMessageColorStyle(color)}
    >
      {!onlyCode && (
        <div className={getMessageMultilineCodeHeadClassName(variant, color)}>
          <Typography
            variant="body-l-medium"
            className={getMessageMultilineCodeLanguageClassName(variant, color)}
          >
            {languageName}
          </Typography>
          {copyButton}
        </div>
      )}
      <div className={classes.body}>
        <MessageMultilineCodeContent
          $messageColor={color}
          className={codeClassName}
          lazy={lazy}
        >
          {children}
        </MessageMultilineCodeContent>
      </div>
      {!onlyCode && (
        <div className={getMessageMultilineCodeFooterClassName(variant, color)}>
          {copyButton}
        </div>
      )}
    </div>
  );
};
