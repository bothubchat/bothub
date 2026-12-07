/*
 * A single `$` starts a formula only around something that looks like one.
 * Every other `$` is hidden from remark-math: prices written either way
 * (`$10`, `116,64$`), shell variables (`$HOME`) and stray dollars.
 * remark-math pairs any two dollars, so two prices in a line used to become
 * a formula of the text between them.
 */

/**
 * Stands for a `$` that is text until `restoreTextDollars` puts it back. A
 * `\$` escape would stay visible where markdown keeps backslashes (code,
 * indented code); this character is a symbol, like `$`, so bold and italic
 * around it parse the same.
 */
export const TEXT_DOLLAR = '\uFFFC';
const TEXT_DOLLAR_PATTERN = /\uFFFC/g;

export const restoreTextDollars = (value: string): string =>
  value.replace(TEXT_DOLLAR_PATTERN, '$');

const MATH_BODY_PATTERN = /[=^_{}]|\\[a-zA-Z]+|[+\-*/<>]\s*\d|\d\s*[+\-*/<>]/;
const SIMPLE_EXPRESSION_PATTERN = /^[\sA-Za-z\d+\-*/<>=()|.,']+$/;
const SINGLE_VARIABLE_PATTERN = /^\s*[A-Za-z]'*\s*$/;
// Letters of scripts formulas are not written in: Cyrillic, Chinese,
// Japanese, Korean.
const PROSE_SCRIPT_PATTERN =
  /[а-яё\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/iu;
// Two English words in a row: `5-10 for basic, 20`, `5/mo or 50`.
const LATIN_PROSE_PATTERN = /(?<![\\A-Za-z])[A-Za-z]{2,}\s+[A-Za-z]{2,}/;
// Words of formulas written without a backslash: `$a mod b$`, `$dx dy$`.
const MATH_WORDS =
  '(?<![\\\\A-Za-z])(?:d[a-z]|mod|log|ln|lg|sin|cos|tan|max|min|lim|exp|det|gcd)(?![A-Za-z])';
const MATH_WORD_PATTERN = new RegExp(MATH_WORDS);
const MATH_WORDS_PATTERN = new RegExp(MATH_WORDS, 'g');
// `$a ≤ b$`, `$α + β$`: math written with Unicode symbols.
const MATH_SYMBOL_PATTERN = /[≤≥≠≈±×÷·∞∑∏∫√∂∆∇∈∉⊂⊆∪∩→←↔⇒⇔′″α-ωΑ-Ω]/;
// `$x, y$`, `$(a, b)$`.
const MATH_LIST_PATTERN = /^[\w()'.]+(?:,\s*[\w()'.]+)+$/;
// A bare `=` is not enough: `20 $ × 3 = 60 $` is a sum of prices.
const PADDED_MATH_PATTERN = /[\^_{}]|\\[a-zA-Z]+/;
const LATEX_COMMAND_PATTERN = /\\[a-zA-Z]+/g;
const PLAIN_WORD_PATTERN = /[A-Za-z]{3,}/;
// A `$` right before a letter starts a shell variable: `$HOME/$USER`. Not
// after a one-letter formula: `$k$th`.
const VARIABLE_START_PATTERN = /[A-Za-z_]/;
const ONE_LETTER_PATTERN = /^[A-Za-z]$/;
const BRACE_GROUP_PATTERN = /\{[^{}]*\}/g;
// Markup a formula never has: bold, code, the bullet models use in lists.
const MARKUP_PATTERN = /\*\*|`|•/;
// `<https://…>` and bare `https://…`: an escape would get into the address.
const URL_PATTERN =
  /<[a-z][a-z\d+.-]{1,31}:[^\s<>]*>|(?:https?:\/\/|www\.)[^\s<>]+/iy;
const URL_START_PATTERN = /[<hw]/i;
const WORD_CHAR_PATTERN = /[\p{L}\d]/u;

function isWhitespace(char: string | undefined): boolean {
  return char === ' ' || char === '\n' || char === '\t' || char === '\r';
}

function isDigit(char: string | undefined): boolean {
  return char !== undefined && char >= '0' && char <= '9';
}

export function looksLikeMathBody(body: string): boolean {
  if (MATH_BODY_PATTERN.test(body)) {
    return true;
  }

  return (
    SIMPLE_EXPRESSION_PATTERN.test(body) &&
    /[A-Za-z]/.test(body) &&
    /[+\-*/<>=]/.test(body)
  );
}

export function looksLikeInlineMathBody(body: string): boolean {
  return looksLikeMathBody(body) || SINGLE_VARIABLE_PATTERN.test(body);
}

function removeBraceGroups(body: string): string {
  let current = body;
  let previous = '';
  while (current !== previous) {
    previous = current;
    current = current.replace(BRACE_GROUP_PATTERN, '');
  }
  return current;
}

/**
 * Words and markup a formula cannot have. Words are allowed only inside
 * braces: `\text{скорость}`, `v_{ср}`.
 */
function hasProse(body: string): boolean {
  if (MARKUP_PATTERN.test(body)) {
    return true;
  }
  const outsideBraces = removeBraceGroups(body);
  return (
    PROSE_SCRIPT_PATTERN.test(outsideBraces) ||
    LATIN_PROSE_PATTERN.test(outsideBraces.replace(MATH_WORDS_PATTERN, ''))
  );
}

/**
 * `$ S = \frac{a}{b} $`: remark-math strips the padding like in a code span.
 * Only clear LaTeX without plain words is taken, so `5 $ when x = 3 $` and
 * `$ 30 и 5 $` stay text.
 */
function isPaddedFormula(body: string): boolean {
  const inner = body.trim();
  return (
    inner !== '' &&
    isWhitespace(body[0]) &&
    isWhitespace(body[body.length - 1]) &&
    PADDED_MATH_PATTERN.test(inner) &&
    !PLAIN_WORD_PATTERN.test(
      inner.replace(LATEX_COMMAND_PATTERN, '').replace(MATH_WORDS_PATTERN, ''),
    ) &&
    isInlineFormula(inner)
  );
}

/**
 * Whether `$body$` is a formula: `$x$`, `$f(x)$`, `$a^2 + b^2$`, `$25$`.
 * A body without spaces is one; a body with spaces has to look like math.
 */
export function isInlineFormula(body: string): boolean {
  if (!body.includes('\n') && isPaddedFormula(body)) {
    return true;
  }

  if (
    body === '' ||
    isWhitespace(body[0]) ||
    isWhitespace(body[body.length - 1]) ||
    body.includes('\n') ||
    hasProse(body)
  ) {
    return false;
  }

  return (
    !/\s/.test(body) ||
    looksLikeInlineMathBody(body) ||
    MATH_SYMBOL_PATTERN.test(body) ||
    (MATH_WORD_PATTERN.test(body) && SIMPLE_EXPRESSION_PATTERN.test(body)) ||
    MATH_LIST_PATTERN.test(body)
  );
}

/**
 * The next single `$` of the line, `-1` if there is none. A `$$` ends the
 * search: it is display math, not the end of an inline formula.
 */
function findLineDollar(text: string, from: number): number {
  for (let index = from; index < text.length; index += 1) {
    const char = text[index];
    if (char === '\\') {
      index += 1;
    } else if (char === '\n') {
      return -1;
    } else if (char === '$') {
      return text[index + 1] === '$' ? -1 : index;
    }
  }
  return -1;
}

/**
 * While a message is streaming, a `$` at the end may open a formula whose
 * closing dollar has not arrived yet: it is kept so the formula is hidden
 * until it is complete instead of showing raw TeX.
 */
function mayOpenStreamedFormula(text: string, index: number): boolean {
  const rest = text.slice(index + 1);
  return (
    !rest.includes('\n') &&
    !isDigit(text[index - 1]) &&
    !isDigit(rest[0]) &&
    (rest === '' || !isWhitespace(rest[0])) &&
    !hasProse(rest)
  );
}

/** The address that starts at `index`, copied as is. */
function findUrlAt(text: string, index: number): string | undefined {
  if (
    !URL_START_PATTERN.test(text[index]) ||
    WORD_CHAR_PATTERN.test(text[index - 1] ?? '')
  ) {
    return undefined;
  }
  URL_PATTERN.lastIndex = index;
  return URL_PATTERN.exec(text)?.[0];
}

export interface EscapeTextDollarsOptions {
  /** The message is streaming and the text is its end. */
  typingTail?: boolean;
}

/**
 * Replaces with `TEXT_DOLLAR` every single `$` of a text that does not
 * delimit a formula. A formula is `$body$` on one line with
 * `isInlineFormula(body)`, no digit right before the opening dollar
 * (`116,64$`), none right after the closing one (Pandoc's rule) and no
 * letter after it (`$HOME/$USER`). `$$` is display math and is kept.
 */
export function escapeTextDollars(
  text: string,
  { typingTail = false }: EscapeTextDollarsOptions = {},
): string {
  let result = '';
  let index = 0;

  while (index < text.length) {
    const char = text[index];

    if (char === '\\') {
      // `\$$` of a streamed message is a display delimiter not closed yet.
      const length = typingTail && text.startsWith('\\$$', index) ? 3 : 2;
      result += text.slice(index, index + length);
      index += length;
      continue;
    }

    const url = findUrlAt(text, index);
    if (url) {
      result += url;
      index += url.length;
      continue;
    }

    if (char !== '$') {
      result += char;
      index += 1;
      continue;
    }

    if (text[index + 1] === '$') {
      result += '$$';
      index += 2;
      continue;
    }

    const close = findLineDollar(text, index + 1);
    const isFormula =
      close !== -1 &&
      !isDigit(text[index - 1]) &&
      !isDigit(text[close + 1]) &&
      isInlineFormula(text.slice(index + 1, close)) &&
      (ONE_LETTER_PATTERN.test(text.slice(index + 1, close)) ||
        !VARIABLE_START_PATTERN.test(text[close + 1] ?? ''));

    if (isFormula) {
      result += text.slice(index, close + 1);
      index = close + 1;
      continue;
    }

    const isStreamed =
      close === -1 && typingTail && mayOpenStreamedFormula(text, index);

    result += isStreamed ? '$' : TEXT_DOLLAR;
    index += 1;
  }

  return result;
}
