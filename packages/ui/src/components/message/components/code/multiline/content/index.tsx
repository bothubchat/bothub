import { lazy, memo, Suspense, useRef } from 'react';
import { useNearScreen } from '@/ui/utils/useNearScreen';
import { MessageMultilineCodeContentProps } from './types';
import {
  getMessageCodeClassName,
  messageCodeContentClasses as classes,
} from './class-names';

const MessageMultilineCodeContentHighlighted = lazy(() =>
  import('./highlighted').then((module) => ({
    default: module.MessageMultilineCodeContentHighlighted,
  })),
);

/** The code until it is highlighted, as high as it will be. */
const PlainCode: React.FC<{ children: string; className: string }> = ({
  children,
  className,
}) => {
  const code = children.replace(/\n$/, '');
  const lastLineStart = code.lastIndexOf('\n') + 1;

  return (
    <pre>
      <code className={className}>
        {code.slice(0, Math.max(0, lastLineStart - 1))}
        <div className={classes['last-line']}>{code.slice(lastLineStart)}</div>
      </code>
    </pre>
  );
};

export const MessageMultilineCodeContent = memo(
  ({
    children,
    $messageColor,
    className,
    lazy: isLazy = false,
  }: MessageMultilineCodeContentProps) => {
    const code = children?.toString() ?? '';

    const ref = useRef<HTMLDivElement>(null);
    const isNear = useNearScreen(ref, isLazy);

    const plainCode = (
      <PlainCode
        className={getMessageCodeClassName(false, $messageColor, className)}
      >
        {code}
      </PlainCode>
    );

    return (
      <div
        className={classes.root}
        ref={ref}
        // used by useMessageCopyHandler to determine if text must be transformed
        data-codeblock="true"
      >
        {isNear ? (
          <Suspense fallback={plainCode}>
            <MessageMultilineCodeContentHighlighted
              className={getMessageCodeClassName(
                true,
                $messageColor,
                className,
              )}
            >
              {code}
            </MessageMultilineCodeContentHighlighted>
          </Suspense>
        ) : (
          plainCode
        )}
      </div>
    );
  },
);
