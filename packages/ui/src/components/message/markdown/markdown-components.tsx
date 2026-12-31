import React, { createContext, memo, useContext, useMemo } from 'react';
import { type Components } from 'react-markdown';
import type { Element } from 'hast';
import {
  GeneratedDocumentBlock,
  MessageComponentsProps,
  MessageImage,
  MessageImageProps,
  MessageInlineCode,
  MessageMultilineCode,
} from '@/ui/components/message/components';
import { MessageCodeTypingContext } from '@/ui/components/message/components/code/multiline/content/typing';
import { useMessage } from '@/ui/components/message/context';
import { useMarkdownPlugins } from './useMarkdownPlugins';
import {
  formatMessageDocumentLines,
  isDocumentLanguage,
  normalizeMessageMarkdown,
} from './utils';
import { MATH_TAG_NAME, getLoadedMath } from './math-loader';
import type { MarkdownMathProps } from './math';
import { markdownClassNames } from './class-names';
import { getMarkdownCodeInfo, markdownElements } from './elements';

/*
 * Components passed to react-markdown must keep a stable identity: a new
 * function on every render makes React remount the whole markdown tree on each
 * streamed chunk (code highlighting restarts, images reload, selection is lost).
 * Values that depend on props are read from context instead of closures.
 */
const MessageMarkdownComponentsContext = createContext<MessageComponentsProps>(
  {},
);

export const MessageMarkdownComponentsProvider =
  MessageMarkdownComponentsContext.Provider;

/**
 * Start of the line that opens the code block a streamed markdown block ends
 * in, `null` if there is no such code. Only that code changes on every chunk:
 * it is shown as plain text and highlighted once it is complete.
 */
const MessageMarkdownOpenCodeContext = createContext<number | null>(null);

export const MessageMarkdownOpenCodeProvider =
  MessageMarkdownOpenCodeContext.Provider;

const MarkdownImage: Components['img'] = ({ src, alt }) => {
  const components = useContext(MessageMarkdownComponentsContext);

  if (!src || typeof src !== 'string') return null;

  const imageProps: MessageImageProps = {
    ...components.image,
    src,
    alt,
    disableSkeleton: true,
    buttons: null,
  };

  return (
    <MessageImage
      {...imageProps}
      {...(components.image?.buttons && {
        buttons: components.image.buttons(imageProps),
      })}
    />
  );
};

// Math elements come only from the plugins of the loaded formula chunk.
const MarkdownMathElement = (props: MarkdownMathProps) => {
  const math = getLoadedMath();
  return math ? <math.MarkdownMath {...props} /> : props['data-tex'];
};

// `Components` only knows intrinsic elements, the math element is custom.
const mathComponents = {
  [MATH_TAG_NAME]: MarkdownMathElement,
} as Components;

/** The elements of a message and of a document in it. */
export const baseMarkdownComponents: Components = {
  ...markdownElements,
  ...mathComponents,
  img: MarkdownImage,
};

interface MarkdownDocumentProps {
  code: string;
  isTg: boolean;
  copyLabel?: string;
}

// A document block has its own markdown: it is parsed again only when its
// code changes, not on every chunk streamed after it.
const MarkdownDocument = memo(
  ({ code, isTg, copyLabel }: MarkdownDocumentProps) => {
    const { typing } = useMessage();
    const normalizedCode = useMemo(
      () =>
        normalizeMessageMarkdown(formatMessageDocumentLines(code), { typing }),
      [code, typing],
    );
    const { remarkPlugins, rehypePlugins } = useMarkdownPlugins(normalizedCode);

    return (
      <GeneratedDocumentBlock
        code={normalizedCode}
        copyLabel={copyLabel}
        remarkPlugins={remarkPlugins}
        rehypePlugins={rehypePlugins}
        baseComponents={baseMarkdownComponents}
        isTg={isTg}
      />
    );
  },
);

const MarkdownCode: Components['code'] = ({ node, className, children }) => {
  const components = useContext(MessageMarkdownComponentsContext);
  const openCodeStart = useContext(MessageMarkdownOpenCodeContext);
  const { code, language, isInline } = getMarkdownCodeInfo(className, children);

  if (!code) return null;

  if (isDocumentLanguage(language)) {
    return (
      <MarkdownDocument
        code={code}
        isTg={language.toLowerCase() === 'tg'}
        copyLabel={components.document?.copyLabel}
      />
    );
  }

  if (isInline) {
    return <MessageInlineCode>{code}</MessageInlineCode>;
  }

  // Code that starts before the open fence is complete.
  const start = node?.position?.start.offset;
  const isTyped =
    openCodeStart !== null && (start === undefined || start >= openCodeStart);

  return (
    <MessageCodeTypingContext.Provider value={isTyped}>
      <MessageMultilineCode
        {...components.code}
        className={className}
      >
        {code}
      </MessageMultilineCode>
    </MessageCodeTypingContext.Provider>
  );
};

// A document block is text, not code: `<pre>` would make it monospace.
const isDocumentPre = (node: Element | undefined): boolean => {
  const code = node?.children[0];
  if (code?.type !== 'element' || code.tagName !== 'code') {
    return false;
  }
  const { className } = code.properties;
  const classNames = Array.isArray(className) ? className.join(' ') : '';
  return isDocumentLanguage(getMarkdownCodeInfo(classNames, '').language);
};

const MarkdownPre: Components['pre'] = ({ node, children }) =>
  isDocumentPre(node) ? (
    children
  ) : (
    <pre className={markdownClassNames.pre}>{children}</pre>
  );

export const messageMarkdownComponents: Components = {
  ...baseMarkdownComponents,
  pre: MarkdownPre,
  code: MarkdownCode,
};
