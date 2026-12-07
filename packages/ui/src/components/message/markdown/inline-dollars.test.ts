import { describe, expect, test } from 'vitest';
import {
  TEXT_DOLLAR,
  escapeTextDollars,
  isInlineFormula,
  restoreTextDollars,
} from './inline-dollars';

// `¤` marks the dollars that stay text.
const escape = (text: string, typingTail = false) =>
  escapeTextDollars(text, { typingTail }).replaceAll(TEXT_DOLLAR, '¤');

describe('isInlineFormula', () => {
  test.each([
    'x',
    "f'",
    'E = mc^2',
    'a_i + b_i',
    '\\alpha',
    '2+3/2',
    '25',
    '3,14',
    'v_{ср} = S/t',
    't_{\\text{общ}} = t_1 + t_2',
    '\\frac{a}{b}',
    'f(x)',
    'O(n)',
    'AB',
    '2x',
    'P(A)',
    'n!',
    '|x|',
    'x, y',
    '(a, b)',
    "f'(x)",
    'α',
    'a ≤ b',
    'x²',
    '\\sin x + \\cos y',
    'dx dy',
    '\\iint f dx dy',
    'a mod b',
    'O(n log n)',
    ' S = \\frac{a}{1-r} ',
    ' \\lim_{x\\to 0} \\frac{\\sin x}{x} = 1 ',
  ])('accepts %s', (body) => {
    expect(isInlineFormula(body)).toBe(true);
  });

  test.each([
    '',
    ' x',
    'x ',
    ') — ты просил оставить ради GPU, сейчас там только сборки (',
    '), `misc` (5,49',
    ' и ',
    'HOME и ',
    'x\ny',
    '**a**',
    'a • b',
    'скорость = 5',
    '5 и 6',
    '5-10 for basic, 20',
    '5/mo or 50',
    '5 to log in, 20',
    '5（约），用',
    ' x ',
    ' 30 и 5 ',
    ' when x = 3 ',
    ' x = 1',
    ' × 3 = 60 ',
    ' * 12 = 120 ',
    ' = 50 ',
  ])('rejects %j', (body) => {
    expect(isInlineFormula(body)).toBe(false);
  });
});

describe('escapeTextDollars', () => {
  test('escapes prices written after the number', () => {
    expect(
      escape(
        'gpu-box (116,64$) — ты просил, chat-server (21,59$), misc (5,49$).',
      ),
    ).toBe(
      'gpu-box (116,64¤) — ты просил, chat-server (21,59¤), misc (5,49¤).',
    );
    expect(escape('**165,31$ + 5 440₽ / мес.** и ещё 10$')).toBe(
      '**165,31¤ + 5 440₽ / мес.** и ещё 10¤',
    );
    expect(escape('5$, 7$, 9$')).toBe('5¤, 7¤, 9¤');
  });

  test('escapes prices written before the number', () => {
    expect(escape('Цена $10 и $20, скидка $5.')).toBe(
      'Цена ¤10 и ¤20, скидка ¤5.',
    );
    expect(escape('(≈$5) и ($10)')).toBe('(≈¤5) и (¤10)');
    expect(escape('$5/$10, $5-$10 и $5k-$10k')).toBe(
      '¤5/¤10, ¤5-¤10 и ¤5k-¤10k',
    );
  });

  test('escapes prices around English words', () => {
    expect(escape('Costs $5-10 for basic, 20$ for pro')).toBe(
      'Costs ¤5-10 for basic, 20¤ for pro',
    );
    expect(escape('$5/mo or 50$/yr')).toBe('¤5/mo or 50¤/yr');
  });

  test('escapes shell variables', () => {
    expect(escape('Задай $HOME и $PATH, затем')).toBe(
      'Задай ¤HOME и ¤PATH, затем',
    );
    expect(escape('cd $HOME/$USER и echo $A-$B')).toBe(
      'cd ¤HOME/¤USER и echo ¤A-¤B',
    );
  });

  test('keeps formulas', () => {
    const text =
      'Инлайн $E = mc^2$, $x$ и $a_i + b_i$, равно $25$, $f(x)$, $O(n)$, $AB$, $2x$ и $3n$.';
    expect(escape(text)).toBe(text);
  });

  test('keeps a one-letter formula before a word', () => {
    const text = 'the $k$th element, $n$s and $x$_1';
    expect(escape(text)).toBe(text);
  });

  test('keeps addresses as they are', () => {
    const text =
      'Ссылка <https://example.com/?q=$HOME&x=$5> и https://example.com/pay?amount=$5&cur=$ и www.x.com/$a';
    expect(escape(text)).toBe(text);
    expect(escape('ahttps://x.com/$5 и 5$')).toBe('ahttps://x.com/¤5 и 5¤');
  });

  test('keeps a formula after a price', () => {
    expect(escape('Цена 5$, а формула $x^2$')).toBe('Цена 5¤, а формула $x^2$');
  });

  test('does not pair dollars of different lines', () => {
    expect(escape('Цена $x\nи y$')).toBe('Цена ¤x\nи y¤');
  });

  test('keeps escaped dollars and display math', () => {
    expect(escape('\\$5 и $$\nx^2')).toBe('\\$5 и $$\nx^2');
    expect(escape('\\\\$x$')).toBe('\\\\$x$');
  });

  test('keeps `\\$$` open only while it may be streamed', () => {
    expect(escape('\\$$x', true)).toBe('\\$$x');
    expect(escape('Цена \\$$ и стоимость $x^2$ тут')).toBe(
      'Цена \\$¤ и стоимость $x^2$ тут',
    );
  });

  test('keeps a formula that may still be streamed at the end', () => {
    expect(escape('Значит $x^{2', true)).toBe('Значит $x^{2');
    expect(escape('Значит $', true)).toBe('Значит $');
    expect(escape('Цена $10', true)).toBe('Цена ¤10');
    expect(escape('Итого 100$', true)).toBe('Итого 100¤');
    expect(escape('(116,64$) — ты', true)).toBe('(116,64¤) — ты');
    expect(escape('$x\nи', true)).toBe('¤x\nи');
    expect(escape('Use $HOME and more', true)).toBe('Use ¤HOME and more');
  });

  test('restores the dollars it hid', () => {
    const text = 'Цена $10 и 20$, $x$ и `$HOME`';
    expect(restoreTextDollars(escapeTextDollars(text))).toBe(text);
  });

  // Every dollar it keeps delimits a formula, so a second pass keeps them.
  test('is stable', () => {
    const alphabet = ['$', '$', '1', '5', 'x', 'и', '^', '\\', ' ', ',', '\n'];
    let seed = 7;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };

    for (let sample = 0; sample < 3000; sample++) {
      const length = 1 + Math.floor(random() * 40);
      let input = '';
      for (let i = 0; i < length; i++) {
        input += alphabet[Math.floor(random() * alphabet.length)];
      }

      const output = escapeTextDollars(input);
      expect(escapeTextDollars(output), input).toBe(output);
    }
  });
});
