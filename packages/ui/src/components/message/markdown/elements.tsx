import React from 'react';
import { type Components } from 'react-markdown';
import type { Element } from 'hast';
import { MessageCite } from '@/ui/components/message/components/cite';
import { markdownClassNames } from './class-names';

export interface MarkdownCodeInfo {
  code: string;
  language: string;
  isInline: boolean;
}

export const getMarkdownCodeInfo = (
  className: string | undefined,
  children: React.ReactNode,
): MarkdownCodeInfo => {
  const rawCode = String(children ?? '');
  const match = /language-(\w+)/.exec(className || '');

  return {
    code: rawCode.replace(/\n$/, ''),
    language: match ? match[1] : '',
    // react-markdown v10 has no `inline` prop: fenced blocks always end with a
    // newline or carry a language class, inline code never does.
    isInline: !className?.startsWith('language-') && !rawCode.endsWith('\n'),
  };
};

const isAnchorLink = (href?: string) => !!href && href.startsWith('#');

export const markdownLinkTargetProps = (href?: string) =>
  isAnchorLink(href) ? {} : { target: '_blank', rel: 'noopener noreferrer' };

const md = markdownClassNames;

const getListItemClassName = (className?: string) =>
  className ? `${md.listItem} ${className}` : md.listItem;

const countListItems = (node: Element | undefined): number =>
  node?.children.filter(
    (child) => child.type === 'element' && child.tagName === 'li',
  ).length ?? 0;

/**
 * GFM puts the start of an ordered list in `start`, the counter follows it.
 * The column of the numbers fits the longest one: `10.` is wider than `9.`.
 */
const getListStyle = (
  start: number | undefined,
  count: number,
): React.CSSProperties => {
  const last = (start ?? 1) + Math.max(count, 1) - 1;
  return {
    ...(start !== undefined && { counterSet: `item ${start - 1}` }),
    '--bh-md-marker-digits': String(last).length,
  } as React.CSSProperties;
};

const getListDelimiter = (node: Element | undefined): string | undefined => {
  const delimiter = node?.properties.dataDelimiter;
  return typeof delimiter === 'string' ? delimiter : undefined;
};

/*
 * Plain tags with the classes styled by the markdown container: no component,
 * Typography or context subscription per element. The markup is the same as
 * the Message* components render, without their classes. Shared by
 * MessageMarkdown and StaticMarkdown, which renders in server components: no
 * state or effects here.
 */
export const markdownElements: Components = {
  p: ({ children }) => <p className={md.paragraph}>{children}</p>,
  b: ({ children }) => <b className={md.bold}>{children}</b>,
  strong: ({ children }) => <strong className={md.bold}>{children}</strong>,
  i: ({ children }) => <i className={md.italic}>{children}</i>,
  em: ({ children }) => <em className={md.italic}>{children}</em>,
  del: ({ children }) => <del className={md.strike}>{children}</del>,
  blockquote: ({ children }) => (
    <blockquote className={md.blockquote}>{children}</blockquote>
  ),
  details: ({ children }) => (
    <details className={md.details}>{children}</details>
  ),
  summary: ({ children }) => (
    <summary className={md.summary}>{children}</summary>
  ),
  cite: ({ children }) => <MessageCite>{children}</MessageCite>,
  hr: () => <hr className={md.hr} />,
  pre: ({ children }) => <pre className={md.pre}>{children}</pre>,
  table: ({ children }) => (
    <div className={md.table}>
      <table className={md.tableContent}>{children}</table>
    </div>
  ),
  td: ({ style, children }) => (
    <td
      className={md.tableCell}
      style={style}
    >
      <span className={md.tableCellText}>{children}</span>
    </td>
  ),
  th: ({ style, children }) => (
    <th
      className={md.tableCell}
      style={style}
    >
      <span className={md.tableCellText}>{children}</span>
    </th>
  ),
  ul: ({ children }) => <ul className={md.list}>{children}</ul>,
  ol: ({ node, start, children }) => (
    <ol
      className={md.list}
      start={start}
      style={getListStyle(start, countListItems(node))}
      data-delimiter={getListDelimiter(node)}
    >
      {children}
    </ol>
  ),
  li: ({ id, className, children }) => (
    <li
      id={id}
      className={getListItemClassName(className)}
    >
      {children}
    </li>
  ),
  h1: ({ children }) => <h1 className={md.title}>{children}</h1>,
  // GFM footnotes add a visually hidden English "Footnotes" heading.
  h2: ({ className, children }) =>
    className?.includes('sr-only') ? null : (
      <h2 className={md.title}>{children}</h2>
    ),
  h3: ({ children }) => <h3 className={md.title}>{children}</h3>,
  h4: ({ children }) => <h4 className={md.title}>{children}</h4>,
  h5: ({ children }) => <h5 className={md.title}>{children}</h5>,
  h6: ({ children }) => <h6 className={md.title}>{children}</h6>,
  a: ({ id, href, children }) => (
    <a
      id={id}
      href={href}
      className={md.link}
      {...markdownLinkTargetProps(href)}
    >
      {children}
    </a>
  ),
};
