import ReactMarkdown, { type Components } from 'react-markdown';
import { Typography } from '@/ui/components/typography';
import { tooltipClasses } from './class-names';

/*
 * The markdown chunk of tooltips, loaded by `loadTooltipMarkdown` only when a
 * tooltip with `markdown` mounts.
 */

const markdownComponents: Components = {
  p: ({ children }) => (
    <Typography
      component="p"
      variant="body-s-medium"
      className={tooltipClasses.label}
    >
      {children}
    </Typography>
  ),
  b: ({ children }) => (
    <Typography
      variant="body-s-semibold"
      className={tooltipClasses['label-bold']}
    >
      {children}
    </Typography>
  ),
  strong: ({ children }) => (
    <Typography
      component="strong"
      variant="body-s-semibold"
      className={tooltipClasses['label-bold']}
    >
      {children}
    </Typography>
  ),
  code: ({ children }) => (
    <Typography
      component="code"
      variant="body-s-medium"
      className={tooltipClasses.code}
    >
      {children}
    </Typography>
  ),
};

export interface TooltipMarkdownContentProps {
  children: string;
}

export const TooltipMarkdownContent: React.FC<TooltipMarkdownContentProps> = ({
  children,
}) => <ReactMarkdown components={markdownComponents}>{children}</ReactMarkdown>;
