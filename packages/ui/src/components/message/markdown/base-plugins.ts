import remarkGfm from 'remark-gfm';
import type { PluggableList } from 'unified';
import {
  remarkCite,
  remarkHtmlBreak,
  remarkSoftBreak,
} from './markdown-plugins';
import {
  remarkDetails,
  remarkInlineHtmlTags,
  remarkListDelimiter,
  remarkLooseStrong,
  remarkNumberAsterisks,
  remarkTextDollars,
} from './markdown-text-plugins';

export interface MarkdownPlugins {
  remarkPlugins: PluggableList;
  rehypePlugins: PluggableList;
}

// The lists keep their identity: parsed blocks are cached by them.
// `~5 … ~10~` is not struck through: models use `~` for "about".
export const gfm: PluggableList[number] = [remarkGfm, { singleTilde: false }];

// After the parsing plugins; `remarkSoftBreak` after the ones that read the
// source, its text has no positions; `remarkTextDollars` sees every node.
export const textPlugins: PluggableList = [
  remarkCite,
  remarkHtmlBreak,
  remarkDetails,
  remarkInlineHtmlTags,
  remarkListDelimiter,
  remarkNumberAsterisks,
  remarkLooseStrong,
  remarkSoftBreak,
  remarkTextDollars,
];

/** The plugins of every text, without formulas. */
export const basePlugins: MarkdownPlugins = {
  remarkPlugins: [gfm, ...textPlugins],
  rehypePlugins: [],
};
