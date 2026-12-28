import { memo, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { processSelection } from '@/ui/utils';
import { useCopiedState } from '@/ui/utils/useCopiedState';
import classes from './styles.module.scss';

interface GeneratedDocumentBlockProps {
  code: string;
  copyLabel?: string;
  remarkPlugins?: React.ComponentProps<typeof ReactMarkdown>['remarkPlugins'];
  rehypePlugins?: React.ComponentProps<typeof ReactMarkdown>['rehypePlugins'];
  baseComponents?: React.ComponentProps<typeof ReactMarkdown>['components'];
  isTg?: boolean;
}

const GeneratedDocumentBlockComponent = ({
  code,
  copyLabel,
  remarkPlugins,
  rehypePlugins,
  baseComponents,
  isTg,
}: GeneratedDocumentBlockProps) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const { copied, markCopied } = useCopiedState(2000);

  const handleCopy = async () => {
    if (!contentRef.current) return;

    const range = document.createRange();
    range.selectNodeContents(contentRef.current);

    const { html, plain } = processSelection(range, !!isTg, !isTg);

    try {
      const clipboardItems: Record<string, Blob> = {};

      if (plain) {
        clipboardItems['text/plain'] = new Blob([plain], {
          type: 'text/plain',
        });
      }
      if (html) {
        clipboardItems['text/html'] = new Blob([html], { type: 'text/html' });
      }

      await navigator.clipboard.write([new ClipboardItem(clipboardItems)]);

      markCopied();
    } catch (err) {
      navigator.clipboard
        .writeText(contentRef.current.innerText)
        .catch(() => {});
    }
  };

  return (
    <div className={classes.root}>
      <div className={classes.top}>
        <button
          type="button"
          className={classes.copy}
          onClick={handleCopy}
        >
          {copied ? '✓' : copyLabel || 'Copy'}
        </button>
      </div>

      <div
        className="ai-generated-document-content"
        ref={contentRef}
        data-codeblock={isTg ? undefined : 'true'}
      >
        <ReactMarkdown
          remarkPlugins={remarkPlugins}
          rehypePlugins={rehypePlugins}
          components={baseComponents}
        >
          {code}
        </ReactMarkdown>
      </div>
    </div>
  );
};

// The block renders its own markdown: it is parsed again only when its props
// change, not on every chunk streamed after it.
export const GeneratedDocumentBlock = memo(GeneratedDocumentBlockComponent);
