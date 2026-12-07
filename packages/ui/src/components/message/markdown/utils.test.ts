import { expect, test, describe } from 'vitest';
import {
  formatMessageDocumentLines,
  getOpenCodeFenceStart,
  normalizeMessageMarkdown,
  unwrapDocumentBlocks,
} from './utils';
import { TEXT_DOLLAR, restoreTextDollars } from './inline-dollars';

// Dollars hidden from remark-math are shown as the escape they stand for.
const normalize = (
  content: string,
  options?: Parameters<typeof normalizeMessageMarkdown>[1],
) => normalizeMessageMarkdown(content, options).replaceAll(TEXT_DOLLAR, '\\$');

describe('normalizeMessageMarkdown', () => {
  test('escapes currency dollars so they are not treated as math', () => {
    expect(normalize('Price is $10')).toBe('Price is \\$10');
    expect(normalize('Costs $5 and $20')).toBe('Costs \\$5 and \\$20');
  });

  test('keeps inline math dollars', () => {
    expect(normalize('Value $x$ here')).toBe('Value $x$ here');
  });

  test('keeps display math blocks', () => {
    const input = 'Before\n$$\na + b\n$$\nAfter';
    expect(normalize(input)).toBe(input);
  });

  test('does not escape dollars inside inline code', () => {
    expect(normalize('Use `$10` in code')).toBe('Use `$10` in code');
  });

  test('does not escape dollars inside fenced code', () => {
    const input = '```\nconst price = $10\n```';
    expect(normalize(input)).toBe(input);
  });

  test('converts escaped and latex math delimiters', () => {
    expect(normalize('\\(a + b\\)')).toBe('$a + b$');
    expect(normalize('\\[a + b\\]')).toBe('$$\na + b\n$$');
    expect(normalize('\\$x\\$')).toBe('$x$');
    expect(normalize(['\\$', '$a + b\\$', '$'].join(''))).toBe('$$\na + b\n$$');
  });

  test('does not rewrite latex delimiters inside code', () => {
    const input = '`\\(a + b\\)`';
    expect(normalize(input)).toBe(input);
  });

  test('escapes currency next to escaped dollars correctly', () => {
    expect(normalize('Total: \\$ already and $12 more')).toBe(
      'Total: \\$ already and \\$12 more',
    );
  });

  test('keeps inline math that starts with a digit', () => {
    expect(normalize('$3k^2 = n^2$')).toBe('$3k^2 = n^2$');
    expect(normalize('$3 = \\frac{m^2}{n^2}$')).toBe('$3 = \\frac{m^2}{n^2}$');
    expect(normalize('$2 \\cdot (3n^2)$')).toBe('$2 \\cdot (3n^2)$');
    expect(normalize('$100$')).toBe('$100$');
  });

  test('does not merge adjacent digit-starting math with surrounding text', () => {
    const input = [
      'Разделим обе части на 3:',
      '$3k^2 = n^2$',
      'Или, переписав наоборот:',
      '$n^2 = 3k^2$',
    ].join('\n');

    expect(normalize(input)).toBe(input);
  });

  test('escapes currency before a later math span', () => {
    expect(normalize('Price is $10 and value $x$')).toBe(
      'Price is \\$10 and value $x$',
    );
  });

  test('escapes currency when a later formula contains operators', () => {
    expect(normalize('Цена $50 и формула $x = y$ тут')).toBe(
      'Цена \\$50 и формула $x = y$ тут',
    );
  });

  test('converts single-variable latex inline math', () => {
    expect(normalize('где \\( x \\) — число')).toBe('где $x$ — число');
  });

  test('keeps escaped currency pairs as text', () => {
    const input = 'От \\$5 - \\$10';
    expect(normalize(input)).toBe(input);
  });

  test('converts latex inline math written over several lines', () => {
    const input =
      'Система \\(\\begin{cases}\nx + y = 2 \\\\\nx - y = 0\n\\end{cases}\\).';
    expect(normalize(input)).toBe(
      'Система $\\begin{cases} x + y = 2 \\\\ x - y = 0 \\end{cases}$.',
    );
  });

  test('turns one-line $$ math on its own line into a block', () => {
    expect(normalize('Формула\n\n$$A = P(1 + r)^{n}$$\n\nдальше')).toBe(
      'Формула\n\n$$\nA = P(1 + r)^{n}\n$$\n\nдальше',
    );
    expect(normalize('- $$a + b$$')).toBe('- $$\n  a + b\n  $$');
  });

  test('keeps one-line $$ math inside a sentence inline', () => {
    const input = 'Значит $$a + b$$ и всё, а тут $$c$$.';
    expect(normalize(input)).toBe(input);
  });

  test('keeps inline math padded with spaces', () => {
    const input = 'Сумма ряда:\n\n$ S = \\frac{a}{1-r} $, а цена 5 $ и 7 $';
    expect(normalize(input)).toBe(
      'Сумма ряда:\n\n$ S = \\frac{a}{1-r} $, а цена 5 \\$ и 7 \\$',
    );
  });

  test('keeps sums of prices padded with spaces as text', () => {
    expect(normalize('Итого: 20 $ × 3 = 60 $')).toBe(
      'Итого: 20 \\$ × 3 = 60 \\$',
    );
    expect(normalize('Сумма 100 $ = 50 $ + 50 $')).toBe(
      'Сумма 100 \\$ = 50 \\$ + 50 \\$',
    );
  });

  test('keeps a multiline \\( of prose as text', () => {
    const prose = 'Скобка \\( в тексте\nи ещё строка \\) тут';
    expect(normalize(prose)).toBe(prose);
    const paragraphs = 'Начало \\(x = 1\n\nновый абзац\\)';
    expect(normalize(paragraphs)).toBe(paragraphs);
  });

  test('does not escape inline math converted from latex delimiters', () => {
    expect(normalize('\\(3 + x\\)')).toBe('$3 + x$');
  });

  test('does not touch tilde and long backtick fences', () => {
    const tilde = '~~~php\n$a = $5;\n~~~';
    expect(normalize(tilde)).toBe(tilde);

    const long = '````md\n```\n$10\n```\n$20\n````';
    expect(normalize(long)).toBe(long);
  });

  test('does not touch unclosed fenced code while streaming', () => {
    const input = 'Код:\n```bash\nx=`date` echo $10 \\(\\d+\\)\n';
    expect(normalize(input)).toBe(input);
  });

  test('does not touch fenced code inside list items', () => {
    const input = '1. Шаг\n   ```bash\n   echo $10\n   ```\n2. Цена $5';
    expect(normalize(input)).toBe(
      '1. Шаг\n   ```bash\n   echo $10\n   ```\n2. Цена \\$5',
    );
  });

  test('handles multi-backtick inline code', () => {
    const input = 'Код ``a ` $10`` и цена $5';
    expect(normalize(input)).toBe('Код ``a ` $10`` и цена \\$5');
  });

  test('keeps display math inside list items indented', () => {
    expect(normalize('1. Шаг:\n   \\[\n   x^2 = 1\n   \\]\n2. Далее')).toBe(
      '1. Шаг:\n   $$\n   x^2 = 1\n   $$\n2. Далее',
    );
    expect(normalize('- \\[x^2 = 1\\]')).toBe('- $$\n  x^2 = 1\n  $$');
    expect(normalize('> \\[x^2 = 1\\]')).toBe('> $$\n> x^2 = 1\n> $$');
  });

  test('renders mid-line display math inline', () => {
    expect(normalize('Формула: \\[x^2 + 1\\] и дальше\n\nАбзац')).toBe(
      'Формула: $\\displaystyle x^2 + 1$ и дальше\n\nАбзац',
    );
    expect(normalize('\\[x^2 + 1\\] — формула')).toBe(
      '$\\displaystyle x^2 + 1$ — формула',
    );
  });

  test('keeps escaped brackets that are not math', () => {
    const input = 'Ссылка \\[1\\] и \\[примечание\\]';
    expect(normalize(input)).toBe(input);
  });
});

describe('normalizeMessageMarkdown while typing', () => {
  const typing = (content: string) => normalize(content, { typing: true });

  test('hides an unclosed display math block', () => {
    expect(typing('Текст\n\n$$\n\\frac{a}{b} + \\left(')).toBe('Текст\n\n');
  });

  test('hides unclosed explicit delimiters', () => {
    expect(typing('Формула:\n\\[\n\\frac{a}{')).toBe('Формула:\n');
    expect(typing('Формула \\(\\frac{1}{')).toBe('Формула ');
    expect(typing('Пусть \\(')).toBe('Пусть ');
    expect(typing('Система \\(\\begin{cases}\nx + y = 2')).toBe('Система ');
    expect(typing('Формула \\$$\\frac{1}{')).toBe('Формула ');
  });

  test('hides unclosed inline math', () => {
    expect(typing('Значит $x^{2')).toBe('Значит ');
    expect(typing('Значит $')).toBe('Значит ');
  });

  test('hides a trailing backslash that may start a delimiter', () => {
    expect(typing('Значит \\')).toBe('Значит ');
  });

  test('keeps closed formulas and text after them', () => {
    const input = 'Готово $x^2$ и $$\na + b\n$$\nдальше \\(y\\) текст';
    expect(typing(input)).toBe(normalize(input));
  });

  test('keeps currency', () => {
    expect(typing('Цена $10')).toBe('Цена \\$10');
    expect(typing('От \\$5 до')).toBe('От \\$5 до');
  });

  test('escapes a stray dollar before the last line', () => {
    expect(typing('Переменная $HOME\nи дальше')).toBe(
      'Переменная \\$HOME\nи дальше',
    );
  });

  test('shows prices and prose after a dollar at the end', () => {
    expect(typing('• gpt4free (116,64$) — ты просил')).toBe(
      '• gpt4free (116,64\\$) — ты просил',
    );
    expect(typing('Переменная $HOME и')).toBe('Переменная \\$HOME и');
    expect(typing('Итого 100$')).toBe('Итого 100\\$');
  });

  test('keeps escaped brackets that are not math', () => {
    expect(typing('Ссылка \\[1\\] и текст')).toBe('Ссылка \\[1\\] и текст');
  });

  test('ignores dollars inside code', () => {
    expect(typing('Код `$x` и\n```bash\necho $HOME\n')).toBe(
      'Код `$x` и\n```bash\necho $HOME\n',
    );
  });

  test('does not trim anything once the message is complete', () => {
    const input = 'Текст\n\n$$\n\\frac{a}{b';
    expect(normalize(input)).toBe(input);
  });
});

describe('normalizeMessageMarkdown escapes', () => {
  const typing = (content: string) => normalize(content, { typing: true });

  test('takes the parity of preceding backslashes into account', () => {
    for (let backslashes = 0; backslashes <= 6; backslashes++) {
      const prefix = `Цена ${'\\'.repeat(backslashes)}`;
      const isEscaped = backslashes % 2 === 1;

      expect(typing(`${prefix}$x^{2`)).toBe(
        isEscaped ? `${prefix}$x^{2` : prefix,
      );
      expect(typing(`${prefix}$$\nx`)).toBe(
        isEscaped ? prefix.slice(0, -1) : prefix,
      );
    }
  });

  test('pairs prices with the right closing dollar', () => {
    expect(normalize('Итого $5 и $x$ и $10')).toBe('Итого \\$5 и $x$ и \\$10');
    expect(normalize('$5$6$7 x$')).toBe('\\$5\\$6\\$7 x\\$');
    expect(normalize('от $5 до $10 за 1$ штуку')).toBe(
      'от \\$5 до \\$10 за 1\\$ штуку',
    );
    expect(normalize('$5 x$ и $6 y$')).toBe('\\$5 x\\$ и \\$6 y\\$');
    expect(normalize('Сумма: $5,\n$6 = x$')).toBe('Сумма: \\$5,\n$6 = x$');
  });

  // Without explicit delimiters normalization only hides dollars.
  test('only hides dollars', () => {
    const alphabet = [
      '$',
      '$',
      '1',
      '5',
      'x',
      'y',
      'и',
      '^',
      '\\',
      ' ',
      ' ',
      '.',
      ',',
      '=',
      '\n',
    ];
    // Seeded, so a failure is reproducible.
    let seed = 42;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    for (let sample = 0; sample < 3000; sample++) {
      const length = 1 + Math.floor(random() * 60);
      let input = '';
      for (let i = 0; i < length; i++) {
        input += alphabet[Math.floor(random() * alphabet.length)];
      }

      const output = normalizeMessageMarkdown(input);

      // `\(…\)`, `\[…\]` and `\$…\$` are converted to dollars, a `$$…$$`
      // line becomes a block.
      if (!/\\[[\]()$]/.test(input) && !/^[^\n]*\$\$[^\n]*\$\$/m.test(input)) {
        expect(restoreTextDollars(output), input).toBe(input);
      }
    }
  });
});

describe('normalizeMessageMarkdown performance', () => {
  const measure = (content: string) => {
    const start = performance.now();
    normalize(content);
    normalize(content, { typing: true });
    return performance.now() - start;
  };

  // Used to take seconds: every price scanned the rest of the text.
  test('handles long text with many prices', () => {
    const content = 'Модель стоит $5 за вход и $10 за выход. '.repeat(2500);

    expect(measure(content)).toBeLessThan(1000);
  });

  // Used to take seconds: every backslash counted the ones before it.
  test('handles a long run of backslashes while typing', () => {
    expect(measure('\\'.repeat(50000))).toBeLessThan(1000);
  });
});

describe('getOpenCodeFenceStart', () => {
  test.each([
    ['code that is still typed', 'Пример:\n\n```ts\nconst a = 1;', 9],
    ['a fence that has just opened', 'Пример:\n```', 8],
    ['code in a list item', '1. Установите:\n   ```bash\n   npm i', 15],
    ['a closing fence shorter than the opening', '````\ncode\n```', 0],
    [
      'code after closed code',
      '```ts\nconst a = 1;\n```\n\n```ts\nconst b',
      24,
    ],
  ])('finds the line that opens %s', (_, content, start) => {
    expect(getOpenCodeFenceStart(content)).toBe(start);
  });

  test.each([
    ['text', 'Просто текст'],
    ['closed code', '```ts\nconst a = 1;\n```\n\nДальше'],
    ['closed tilde code', '~~~\ncode\n~~~'],
    ['inline code with three backticks', 'Код ```a``` в строке'],
  ])('ignores %s', (_, content) => {
    expect(getOpenCodeFenceStart(content)).toBeNull();
  });
});

describe('unwrapDocumentBlocks', () => {
  test('turns document blocks into the markdown of the message', () => {
    expect(
      unwrapDocumentBlocks('Готово:\n\n```doc\n# Policy\n- a\n```\n\nКонец'),
    ).toBe('Готово:\n\n# Policy\n- a\n\nКонец');
    expect(unwrapDocumentBlocks('```result\nA\n```\n~~~tg\nB\n~~~')).toBe(
      'A\nB',
    );
  });

  test('keeps code blocks and document fences inside them', () => {
    const content = '```ts\nconst a = 1;\n```\n\n````md\n```doc\nA\n```\n````';
    expect(unwrapDocumentBlocks(content)).toBe(content);
  });
});

describe('formatMessageDocumentLines', () => {
  test('lays out the lines of the text, not of the code', () => {
    const content = '- a\n1.2. b\n\n```\n- a\n1.2. b\n```';
    const expected = '- a\n\n1.2. b\n\n```\n- a\n1.2. b\n```';

    expect(formatMessageDocumentLines(content)).toBe(expected);
  });
});
