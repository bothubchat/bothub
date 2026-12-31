import React, { Fragment, useId } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import { MessageInlineCode } from '@/ui/components/message/components/code/inline';
import { messageMultilineCodeClasses } from '@/ui/components/message/components/code/multiline/class-names';
import {
  getMessageCodeClassName,
  messageCodeContentClasses,
} from '@/ui/components/message/components/code/multiline/content/class-names';
import { useMessage } from '@/ui/components/message/context';
import { useTheme } from '@/ui/theme';
import { getMessageColorStyle } from '../../components/class-names';
import { basePlugins } from '../base-plugins';
import { getMarkdownBlocks } from '../blocks';
import {
  getMessageMarkdownClassName,
  getMessageMarkdownLineClassName,
} from '../class-names';
import { getMarkdownCodeInfo, markdownElements } from '../elements';
import { formatMessageDocumentLines, normalizeMessageMarkdown } from '../utils';

/** Code as MessageMultilineCode shows it with `onlyCode`, not highlighted. */
const StaticCode: Components['code'] = ({ className, children }) => {
  const { color } = useMessage();
  const { code, language, isInline } = getMarkdownCodeInfo(className, children);

  if (!code) {
    return null;
  }
  if (isInline) {
    return <MessageInlineCode>{code}</MessageInlineCode>;
  }

  return (
    <div
      className={messageMultilineCodeClasses.root}
      style={getMessageColorStyle(color)}
    >
      <div className={messageMultilineCodeClasses.body}>
        <div
          className={messageCodeContentClasses.root}
          data-codeblock="true"
        >
          <pre>
            <code className={getMessageCodeClassName(false, color, language)}>
              {code}
            </code>
          </pre>
        </div>
      </div>
    </div>
  );
};

const staticMarkdownComponents: Components = {
  ...markdownElements,
  code: StaticCode,
};

export interface StaticMarkdownProps {
  children: string;
  /** Elements to render instead of the ones of the package. */
  componentsOverride?: Components;
}

/**
 * A finished text in markdown, with the HTML of `<MessageMarkdown
 * forceMarkdown disableTyping>`. No state and no effects: a server component
 * renders it and none of its code goes to the browser. Formulas stay TeX,
 * code isn't highlighted and has no copy button, a picture is an `<img>`.
 */
export const StaticMarkdown: React.FC<StaticMarkdownProps> = ({
  children,
  componentsOverride,
}) => {
  const { variant, color } = useMessage();
  const { mode } = useTheme();
  const id = useId();

  const blocks = getMarkdownBlocks(
    normalizeMessageMarkdown(formatMessageDocumentLines(children), {
      typing: false,
    }),
  );

  return (
    <div
      className={getMessageMarkdownClassName(variant, color, mode)}
      style={getMessageColorStyle(color)}
    >
      <div className={getMessageMarkdownLineClassName(false, color)}>
        {blocks.map((block, index) => (
          <Fragment key={index}>
            {/* As in MarkdownBlocks. */}
            {index > 0 && '\n'}
            <ReactMarkdown
              {...basePlugins}
              // Several texts on a page must not share footnote ids.
              remarkRehypeOptions={{
                clobberPrefix: `${id.replace(/[^a-zA-Z0-9_-]/g, '')}-`,
              }}
              components={
                componentsOverride
                  ? { ...staticMarkdownComponents, ...componentsOverride }
                  : staticMarkdownComponents
              }
            >
              {block}
            </ReactMarkdown>
          </Fragment>
        ))}
      </div>
    </div>
  );
};
