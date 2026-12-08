/*
 * Line fixes for markdown written by models. Code is not passed here.
 */

// `---` (or `- - -`) with up to 3 spaces before it.
const DASH_RULE_PATTERN = /^ {0,3}(?:-[ \t]*){3,}$/;
const DELIMITER_CELL_PATTERN = /^\s*:?-+:?\s*$/;
const INLINE_CODE_PATTERN = /(`+)([^`\n](?:[^\n]*?[^`\n])?)\1(?!`)/g;
const LIST_OR_QUOTE_PATTERN = /^[ \t]*(?:[-*+]|\d{1,9}[.)]|>)/;
const HEADING_PATTERN = /^ {0,3}#/;
// A table may stand in a quote: `> | a | b |`.
const QUOTE_PREFIX_PATTERN = /^(?:[ \t]*>)+/;

const isBlank = (line: string | undefined): boolean =>
  line === undefined || line.trim() === '';

// A paragraph line that `---` under it would turn into a heading.
const isParagraphLine = (line: string | undefined): boolean =>
  !isBlank(line) &&
  !LIST_OR_QUOTE_PATTERN.test(line ?? '') &&
  !HEADING_PATTERN.test(line ?? '') &&
  !(line ?? '').includes('|');

/**
 * Models put `---` right under a line of text to separate parts of an
 * answer. Markdown makes that line a heading (a setext heading), so a blank
 * line is added: the `---` becomes the rule the model meant.
 */
function separateRuleLines(lines: string[]): string[] {
  return lines.flatMap((line, index) =>
    DASH_RULE_PATTERN.test(line) && isParagraphLine(lines[index - 1])
      ? ['', line]
      : [line],
  );
}

const isDelimiterRow = (line: string): boolean => {
  if (!line.includes('|') || !line.includes('-')) {
    return false;
  }
  const cells = line
    .replace(QUOTE_PREFIX_PATTERN, '')
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|');
  return cells.every((cell) => DELIMITER_CELL_PATTERN.test(cell));
};

const escapeCodePipes = (line: string): string =>
  line.replace(INLINE_CODE_PATTERN, (code) =>
    code.replace(/(?<!\\)\|/g, '\\|'),
  );

/**
 * A `|` in the code of a table cell (`` `a | b` ``) splits the cell in two:
 * GFM finds the cells before the code. Escaped, it stays in the code.
 */
function escapeTableCodePipes(lines: string[]): string[] {
  const result = [...lines];
  let inTable = false;

  for (let index = 0; index < result.length; index += 1) {
    const line = result[index];

    if (!inTable && isDelimiterRow(line) && index > 0) {
      inTable = true;
      result[index - 1] = escapeCodePipes(result[index - 1]);
      continue;
    }

    if (inTable && (isBlank(line) || !line.includes('|'))) {
      inTable = false;
    }

    if (inTable) {
      result[index] = escapeCodePipes(line);
    }
  }

  return result;
}

export function fixMarkdownLines(text: string): string {
  return escapeTableCodePipes(separateRuleLines(text.split('\n'))).join('\n');
}
