import type {
  Marked as MarkedInstance,
  TokenizerAndRendererExtension,
} from 'marked';
import {
  getTgMarkdown,
  prepareClipboardHtml,
  processSelection,
} from '@/ui/utils';
import { restoreTextDollars } from './markdown/inline-dollars';
import {
  getLoadedMath,
  loadMath,
  mayContainMath,
  type MathModule,
} from './markdown/math-loader';
import {
  formatMessageDocumentLines,
  normalizeMessageMarkdown,
  unwrapDocumentBlocks,
} from './markdown/utils';

type Marked = MarkedInstance<string, string>;

const escapeHtml = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// After `normalizeMessageMarkdown` a formula is `$…$` or `$$…$$` and a
// currency dollar is a placeholder.
const MATH_PATTERN = /^\$\$[\s\S]+?\$\$|^\$[^$\n]+?\$/;

/**
 * A formula is copied as its TeX: marked would read `\,` or `\{` in it as
 * escapes and drop the backslashes.
 */
const texMath: TokenizerAndRendererExtension = {
  name: 'texMath',
  level: 'inline',
  start: (src) => {
    const index = src.indexOf('$');
    return index === -1 ? undefined : index;
  },
  tokenizer: (src) => {
    const match = MATH_PATTERN.exec(src);
    return match ? { type: 'texMath', raw: match[0] } : undefined;
  },
  renderer: (token) => escapeHtml(token.raw),
};

// marked is needed only to copy a message as rich text: it is a separate
// chunk, loaded when the browser is idle after the first message mounts.
let loadedMarked: Marked | null = null;
let markedPromise: Promise<Marked> | null = null;
let isPreloadScheduled = false;

const loadMarked = (): Promise<Marked> => {
  markedPromise ??= import('marked').then(
    ({ Marked }) => {
      const marked: Marked = new Marked({ extensions: [texMath] });
      loadedMarked = marked;
      return marked;
    },
    (error: unknown) => {
      markedPromise = null;
      throw error;
    },
  );

  return markedPromise;
};

/** Loads marked once, when the browser is idle. */
export const preloadRichText = (): void => {
  if (loadedMarked || isPreloadScheduled || typeof window === 'undefined') {
    return;
  }
  isPreloadScheduled = true;

  const load = () => {
    loadMarked().catch(() => {
      isPreloadScheduled = false;
    });
  };

  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(load, { timeout: 5000 });
  } else {
    window.setTimeout(load, 2000);
  }
};

const createHtmlBlob = (html: string): Blob =>
  new Blob([prepareClipboardHtml(html)], { type: 'text/html' });

// The markdown the message shows: a document block is copied as formatted
// text, not as code, its lines are laid out as in the message, and formulas
// are found as the message finds them.
const getShownMarkdown = (text: string): string =>
  normalizeMessageMarkdown(
    formatMessageDocumentLines(unwrapDocumentBlocks(text)),
  );

// A single newline is a line break, as in the message: editors ignore
// `pre-wrap` on paste and join such lines, also inside list items.
const parseMarkdown = (marked: Marked, text: string): string =>
  restoreTextDollars(
    marked.parse(getShownMarkdown(text), { async: false, breaks: true }),
  );

const renderHtml = (marked: Marked, text: string): Blob =>
  createHtmlBlob(parseMarkdown(marked, text));

const createTextBlob = (text: string): Blob =>
  new Blob([text], { type: 'text/plain' });

// The text the message shows, with the numbers and markers of its lists,
// without the buttons and labels around it.
const renderPlainText = (marked: Marked, text: string): Blob => {
  const root = document.createElement('div');
  root.innerHTML = parseMarkdown(marked, text);
  const range = document.createRange();
  range.selectNodeContents(root);

  return createTextBlob(processSelection(range, false, false).plain.trim());
};

/**
 * Clipboard items of a message copied as rich text, built synchronously:
 * Safari and WKWebView let a page write to the clipboard only within the
 * click, not after a network wait. If marked is not loaded yet, the HTML is
 * a promise, which ClipboardItem accepts: `clipboard.write()` is still called
 * within the click and waits for it. Without marked the HTML is the plain
 * text.
 */
export const getRichText = (text: string): ClipboardItem[] => {
  const html: Blob | Promise<Blob> = loadedMarked
    ? renderHtml(loadedMarked, text)
    : loadMarked().then(
        (marked) => renderHtml(marked, text),
        () =>
          createHtmlBlob(`<p>${escapeHtml(text).replace(/\n/g, '<br>')}</p>`),
      );

  return [
    new ClipboardItem({
      'text/plain': createTextBlob(text),
      'text/html': html,
    }),
  ];
};

/**
 * Clipboard items of a message copied without formatting, built within the
 * click as `getRichText`. Without marked the text is the markdown as is.
 */
export const getMarkdownPlainText = (text: string): ClipboardItem[] => {
  const plain: Blob | Promise<Blob> = loadedMarked
    ? renderPlainText(loadedMarked, text)
    : loadMarked().then(
        (marked) => renderPlainText(marked, text),
        () => createTextBlob(text),
      );

  return [new ClipboardItem({ 'text/plain': plain })];
};

// The text a copy block holds is meant to be sent: it goes without its fence.
const renderTelegramText = (markdown: string, math: MathModule | null): Blob =>
  createTextBlob(
    restoreTextDollars(
      getTgMarkdown(
        markdown,
        math ? [[math.remarkMath, { singleDollarTextMath: true }]] : [],
      ),
    ),
  );

/**
 * Clipboard items of a message copied for Telegram, built within the click
 * as `getRichText`. Formulas are read by remark-math, so they keep their TeX;
 * its chunk is waited for only when the text may have a formula.
 */
export const getTelegramText = (text: string): ClipboardItem[] => {
  const markdown = getShownMarkdown(text);
  const math = getLoadedMath();
  const plain: Blob | Promise<Blob> =
    math || !mayContainMath(markdown)
      ? renderTelegramText(markdown, math)
      : loadMath().then(
          (module) => renderTelegramText(markdown, module),
          () => renderTelegramText(markdown, null),
        );

  return [new ClipboardItem({ 'text/plain': plain })];
};
