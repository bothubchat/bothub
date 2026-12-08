import { describe, expect, test } from 'vitest';
import { fixMarkdownLines } from './markdown-lines';

describe('fixMarkdownLines', () => {
  test('turns `---` under a line of text into a rule', () => {
    expect(fixMarkdownLines('Текст\n---\nДальше')).toBe('Текст\n\n---\nДальше');
    expect(fixMarkdownLines('Текст\n- - -')).toBe('Текст\n\n- - -');
    expect(fixMarkdownLines('Текст\n   ----')).toBe('Текст\n\n   ----');
  });

  test('keeps `---` that is already a rule or not a rule', () => {
    const cases = [
      'Текст\n\n---',
      '---\nТекст',
      '- пункт\n---',
      '# Заголовок\n---',
      '> цитата\n---',
      'Текст\n--',
      'Текст\n    ---',
      'a | b\n---|---',
    ];
    for (const text of cases) {
      expect(fixMarkdownLines(text), text).toBe(text);
    }
  });

  test('escapes pipes in the code of table cells', () => {
    expect(
      fixMarkdownLines(
        [
          '| Код | `a | b` |',
          '|---|---|',
          '| `x | y` | `z` |',
          '| `уже \\| экранирован` | 1 |',
        ].join('\n'),
      ),
    ).toBe(
      [
        '| Код | `a \\| b` |',
        '|---|---|',
        '| `x \\| y` | `z` |',
        '| `уже \\| экранирован` | 1 |',
      ].join('\n'),
    );
  });

  test('escapes pipes in a table without outer pipes', () => {
    expect(fixMarkdownLines('A | B\n:-|-:\n`a|b` | 2')).toBe(
      'A | B\n:-|-:\n`a\\|b` | 2',
    );
  });

  test('escapes every pipe of `||` and pipes of a table in a quote', () => {
    expect(fixMarkdownLines('| A | B |\n|---|---|\n| `a || b` | or |')).toBe(
      '| A | B |\n|---|---|\n| `a \\|\\| b` | or |',
    );
    expect(
      fixMarkdownLines('> | A | B |\n> |---|---|\n> | `x | y` | 1 |'),
    ).toBe('> | A | B |\n> |---|---|\n> | `x \\| y` | 1 |');
  });

  test('does not touch code outside tables', () => {
    const text = 'Команда `a | b`\n\n| A |\n|---|\n| 1 |\n\nПосле `c | d`';
    expect(fixMarkdownLines(text)).toBe(text);
  });
});
