import { lazy, memo, Suspense, useRef } from 'react';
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

export const MessageMultilineCodeContent = memo(
  ({
    children,
    $messageColor,
    className,
  }: MessageMultilineCodeContentProps) => {
    const message = children?.toString().split('\n') ?? [];

    const ref = useRef<HTMLDivElement>(null);

    return (
      <div
        className={classes.root}
        ref={ref}
        // used by useMessageCopyHandler to determine if text must be transformed
        data-codeblock="true"
      >
        <Suspense
          fallback={
            <pre>
              <code
                className={getMessageCodeClassName(
                  false,
                  $messageColor,
                  className,
                )}
              >
                {message.slice(0, -2).join('\n')}
                <div className={classes['last-line']}>{message.slice(-2)}</div>
              </code>
            </pre>
          }
        >
          <MessageMultilineCodeContentHighlighted
            className={getMessageCodeClassName(true, $messageColor, className)}
          >
            {children?.toString() ?? ''}
          </MessageMultilineCodeContentHighlighted>
        </Suspense>
      </div>
    );
  },
);
