/*
 * Remark plugins for markup models write that CommonMark reads differently
 * from what they meant.
 */
import type { Plugin } from 'unified';
import type { List, Parent, PhrasingContent, Root, RootContent } from 'mdast';
import { TEXT_DOLLAR, restoreTextDollars } from './inline-dollars';

type Node = Root | RootContent;

const forEachParent = (node: Node, callback: (parent: Parent) => void) => {
  if (!('children' in node)) {
    return;
  }
  callback(node);
  for (const child of node.children) {
    forEachParent(child, callback);
  }
};

const getSourceOf = (
  node: Pick<Node, 'position'>,
  source: string,
): string | null => {
  const start = node.position?.start.offset;
  const end = node.position?.end.offset;
  return start === undefined || end === undefined
    ? null
    : source.slice(start, end);
};

const ORDERED_MARKER_PATTERN = /^\d{1,9}([.)])/;

/**
 * `1)` lists keep their parenthesis: the number is drawn by CSS from a
 * counter, and mdast does not say which delimiter the list had.
 */
const remarkListDelimiter: Plugin<[], Root> = () => (tree, file) => {
  const source = String(file.value);

  forEachParent(tree, (parent) => {
    if (parent.type !== 'list' || !(parent as List).ordered) {
      return;
    }
    const delimiter = ORDERED_MARKER_PATTERN.exec(
      getSourceOf(parent, source) ?? '',
    )?.[1];
    if (delimiter === ')') {
      parent.data = {
        ...parent.data,
        hProperties: { ...parent.data?.hProperties, dataDelimiter: ')' },
      };
    }
  });
};

// Opens not after a letter or a parenthesis; closes before a letter only
// after punctuation (`**Итого:**текст`): `f(x, **opts)` is code, not bold.
const LOOSE_STRONG_PATTERN =
  /(?<![\p{L}\d(])\*\*(?=[^\s*])([^*\n]*?[^\s*])(?:(?<=[^\P{P}([{])\*\*|\*\*(?![\p{L}\d]))/gu;

const splitLooseStrong = (value: string): PhrasingContent[] => {
  const nodes: PhrasingContent[] = [];
  let lastIndex = 0;

  for (const match of value.matchAll(LOOSE_STRONG_PATTERN)) {
    const index = match.index ?? 0;
    if (index > lastIndex) {
      nodes.push({ type: 'text', value: value.slice(lastIndex, index) });
    }
    nodes.push({
      type: 'strong',
      children: [{ type: 'text', value: match[1] }],
    });
    lastIndex = index + match[0].length;
  }

  if (lastIndex < value.length) {
    nodes.push({ type: 'text', value: value.slice(lastIndex) });
  }

  return nodes;
};

/**
 * `**Итого:**текст`: CommonMark does not close bold after punctuation that
 * is followed by a letter, so the asterisks were shown. Only text written as
 * is turns bold: `\*\*` escaped by the author stays asterisks.
 */
const isWrittenAsterisks = (node: Pick<Node, 'position'>, source: string) => {
  const written = getSourceOf(node, source);
  return written !== null && written.includes('**') && !written.includes('\\*');
};

const remarkLooseStrong: Plugin<[], Root> = () => (tree, file) => {
  const source = String(file.value);

  forEachParent(tree, (parent) => {
    parent.children = parent.children.flatMap((child) =>
      child.type === 'text' &&
      child.value.includes('**') &&
      isWrittenAsterisks(child, source)
        ? splitLooseStrong(child.value)
        : [child],
    ) as Parent['children'];
  });
};

const NUMBER_PATTERN = /^\d+(?:[.,]\d+)?$/;

const getOnlyText = (node: RootContent): string | null =>
  'children' in node &&
  node.children.length === 1 &&
  node.children[0].type === 'text'
    ? node.children[0].value
    : null;

const isNumberEmphasis = (
  node: RootContent,
  previous: RootContent | undefined,
  next: RootContent | undefined,
  source: string,
): boolean => {
  const text = node.type === 'emphasis' ? getOnlyText(node) : null;
  return (
    text !== null &&
    NUMBER_PATTERN.test(text) &&
    getSourceOf(node, source)?.startsWith('*') === true &&
    previous?.type === 'text' &&
    /\d$/.test(previous.value) &&
    next?.type === 'text' &&
    /^\d/.test(next.value)
  );
};

/**
 * `2*3*4`: asterisks between numbers are multiplication, not italics of the
 * middle number.
 */
const remarkNumberAsterisks: Plugin<[], Root> = () => (tree, file) => {
  const source = String(file.value);

  forEachParent(tree, (parent) => {
    const { children } = parent;
    for (let index = 1; index < children.length - 1; index += 1) {
      const previous = children[index - 1];
      const next = children[index + 1];
      if (
        previous.type === 'text' &&
        next.type === 'text' &&
        isNumberEmphasis(children[index], previous, next, source)
      ) {
        previous.value += `*${getOnlyText(children[index])}*${next.value}`;
        // The joined text covers the source of all three nodes.
        if (previous.position && next.position) {
          previous.position.end = next.position.end;
        }
        children.splice(index, 2);
        index -= 1;
      }
    }
  });
};

// Tags without attributes that are safe to render as they are.
const INLINE_TAGS = new Set([
  'b',
  'i',
  'u',
  's',
  'em',
  'strong',
  'del',
  'sub',
  'sup',
  'mark',
  'kbd',
]);
const OPEN_TAG_PATTERN = /^<([a-z]+)>$/i;

const getOpenTag = (node: RootContent): string | null => {
  if (node.type !== 'html') {
    return null;
  }
  const tag = OPEN_TAG_PATTERN.exec(node.value.trim())?.[1].toLowerCase();
  return tag && INLINE_TAGS.has(tag) ? tag : null;
};

const CLOSE_TAG_PATTERN = /^<\/([a-z]+)>$/i;

const getCloseTag = (node: RootContent): string | null => {
  if (node.type !== 'html') {
    return null;
  }
  const tag = CLOSE_TAG_PATTERN.exec(node.value.trim())?.[1].toLowerCase();
  return tag && INLINE_TAGS.has(tag) ? tag : null;
};

/**
 * `H<sub>2</sub>O`, `<u>текст</u>`: raw HTML is not rendered, so a few
 * inline tags without attributes are turned into elements instead of
 * showing the tags as text. A closing tag takes the nearest opening one, so
 * `a<b>c` written as a comparison before `<b>жирный</b>` stays text.
 */
const wrapInlineHtmlTags = (children: RootContent[]): RootContent[] => {
  const result: RootContent[] = [];
  // Where the opening tags not closed yet stand in `result`, by tag.
  const opened = new Map<string, number[]>();

  for (const child of children) {
    const tag = getCloseTag(child);
    const open = tag ? opened.get(tag)?.pop() : undefined;
    if (tag === null || open === undefined) {
      const openTag = getOpenTag(child);
      if (openTag) {
        const positions = opened.get(openTag) ?? [];
        positions.push(result.length);
        opened.set(openTag, positions);
      }
      result.push(child);
      continue;
    }
    // Tags opened inside the element are its text now.
    opened.forEach((positions) => {
      while (positions.length > 0 && positions[positions.length - 1] > open) {
        positions.pop();
      }
    });
    const [, ...content] = result.splice(open);
    result.push({
      type: 'inlineHtmlTag',
      children: content,
      data: { hName: tag },
    } as unknown as RootContent);
  }

  return result;
};

const remarkInlineHtmlTags: Plugin<[], Root> = () => (tree) => {
  forEachParent(tree, (parent) => {
    if (parent.children.some((child) => child.type === 'html')) {
      parent.children = wrapInlineHtmlTags(
        parent.children as RootContent[],
      ) as Parent['children'];
    }
  });
};

// The summary is text only: no tags, so no attributes or nested HTML.
const DETAILS_PATTERN =
  /^<details>\s*(?:<summary>([^<>]*)<\/summary>)?([^<>]*?)(<\/details>)?$/i;
const DETAILS_CLOSE = '</details>';

const toTextParagraphs = (text: string): RootContent[] =>
  text.trim() === ''
    ? []
    : [{ type: 'paragraph', children: [{ type: 'text', value: text.trim() }] }];

const createDetails = (
  summary: string | undefined,
  children: RootContent[],
): RootContent => {
  const title = summary?.trim();
  return {
    type: 'details',
    data: { hName: 'details' },
    children: [
      ...(title
        ? [
            {
              type: 'detailsSummary',
              data: { hName: 'summary' },
              children: [{ type: 'text', value: title }],
            },
          ]
        : []),
      ...children,
    ],
  } as unknown as RootContent;
};

/**
 * `<details><summary>Changelog</summary> … </details>`: the collapsible
 * block models write when asked for one. The markdown between the tags stays
 * markdown. A block without its closing tag (still streaming) stays text.
 */
const remarkDetails: Plugin<[], Root> = () => (tree) => {
  forEachParent(tree, (parent) => {
    const children = parent.children as RootContent[];

    for (let index = 0; index < children.length; index++) {
      const node = children[index];
      const match =
        node.type === 'html' ? DETAILS_PATTERN.exec(node.value.trim()) : null;
      if (!match) {
        continue;
      }

      const [, summary, text, closed] = match;
      if (closed) {
        children[index] = createDetails(summary, toTextParagraphs(text));
        continue;
      }

      const close = children.findIndex(
        (child, childIndex) =>
          childIndex > index &&
          child.type === 'html' &&
          child.value.trim().toLowerCase() === DETAILS_CLOSE,
      );
      if (close === -1) {
        continue;
      }

      const content = children.slice(index + 1, close);
      children.splice(
        index,
        close - index + 1,
        createDetails(summary, [...toTextParagraphs(text), ...content]),
      );
    }
  });
};

const restoreField = (
  node: object,
  field: 'value' | 'url' | 'title' | 'alt',
) => {
  const record = node as Record<string, unknown>;
  const value = record[field];
  if (typeof value === 'string' && value.includes(TEXT_DOLLAR)) {
    record[field] = restoreTextDollars(value);
  }
};

const restoreNodeDollars = (node: Node) => {
  restoreField(node, 'value');
  restoreField(node, 'url');
  restoreField(node, 'title');
  restoreField(node, 'alt');
  if ('children' in node) {
    node.children.forEach(restoreNodeDollars);
  }
};

/**
 * Puts back the dollars `escapeTextDollars` hid from remark-math: in text,
 * code and link addresses alike.
 */
const remarkTextDollars: Plugin<[], Root> = () => (tree) => {
  restoreNodeDollars(tree);
};

export {
  remarkDetails,
  remarkInlineHtmlTags,
  remarkTextDollars,
  remarkListDelimiter,
  remarkLooseStrong,
  remarkNumberAsterisks,
};
