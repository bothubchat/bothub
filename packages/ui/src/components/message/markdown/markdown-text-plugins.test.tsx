import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { cleanup } from '@testing-library/react';
import { customRender } from '@/ui/tests';
import { MessageProvider } from '../context';
import { MessageMarkdown } from '.';
import { loadMath } from './math-loader';
import { TEXT_DOLLAR } from './inline-dollars';

const render = (text: string) =>
  customRender(
    <MessageProvider
      variant="assistant"
      color="default"
      typing={false}
    >
      <MessageMarkdown>{text}</MessageMarkdown>
    </MessageProvider>,
  ).container;

describe('markdown text plugins', () => {
  // Formulas render from the first render once their chunk is loaded.
  beforeAll(async () => {
    await loadMath();
  });

  afterEach(() => {
    cleanup();
  });

  test('closes bold after punctuation followed by a letter', () => {
    const root = render(
      '**Итого:**текст и **ещё**, а `**код**` и \\*\\*не жирный\\*\\*',
    );

    expect(
      [...root.querySelectorAll('strong')].map((node) => node.textContent),
    ).toEqual(['Итого:', 'ещё']);
    expect(root.textContent).toContain('**код**');
    expect(root.textContent).toContain('**не жирный**');
  });

  test('keeps asterisks between numbers', () => {
    const root = render('2*3*4 = 24, а *курсив* остаётся');

    expect(root.textContent).toContain('2*3*4 = 24');
    expect(
      [...root.querySelectorAll('em')].map((node) => node.textContent),
    ).toEqual(['курсив']);
  });

  test('renders safe inline html tags', () => {
    const root = render(
      'H<sub>2</sub>O, x<sup>2</sup>, <u>подчёркнуто</u>, <b>жирный</b> и <script>x</script> <span style="color:red">нет</span>',
    );

    expect(root.querySelector('sub')?.textContent).toBe('2');
    expect(root.querySelector('sup')?.textContent).toBe('2');
    expect(root.querySelector('u')?.textContent).toBe('подчёркнуто');
    expect(root.querySelector('b')?.textContent).toBe('жирный');
    expect(root.querySelector('script, span[style]')).toBeNull();
    expect(root.textContent).toContain('<script>');
  });

  test('pairs a closing tag with the nearest opening one', () => {
    const root = render('a<b>c, <b>жирный</b> и H<sub>2<sub>O</sub>');

    expect(
      [...root.querySelectorAll('b')].map((node) => node.textContent),
    ).toEqual(['жирный']);
    expect(root.textContent).toContain('a<b>c');
    expect(root.querySelector('sub')?.textContent).toBe('O');
  });

  test('keeps a single tilde as text', () => {
    const root = render('Около ~5~ минут и ~~зачёркнуто~~');

    expect(
      [...root.querySelectorAll('del')].map((node) => node.textContent),
    ).toEqual(['зачёркнуто']);
    expect(root.textContent).toContain('~5~');
  });

  test('keeps the delimiter and the width of ordered list numbers', () => {
    const root = render('1) первый\n2) второй\n\n9. девятый\n10. десятый');
    const [parens, dots] = root.querySelectorAll('ol');

    expect(parens.dataset.delimiter).toBe(')');
    expect(parens.style.getPropertyValue('--bh-md-marker-digits')).toBe('1');
    expect(dots.dataset.delimiter).toBeUndefined();
    expect(dots.style.getPropertyValue('--bh-md-marker-digits')).toBe('2');
  });

  test('starts the numbers of a list from zero', () => {
    const root = render('0. ноль\n1. один');

    expect(root.querySelector('ol')?.style.counterSet).toBe('item -1');
  });

  test('renders document blocks outside of pre', () => {
    const root = render(
      '```tg\n**Текст** для Telegram\n```\n\n```js\ncode\n```',
    );

    expect(
      root.querySelector('.ai-generated-document-content')?.closest('pre'),
    ).toBeNull();
    expect(root.querySelectorAll('pre').length).toBeGreaterThan(0);
  });

  test('does not turn prices into formulas', () => {
    const root = render(
      '```tg\n• **gpu-box** (116,64$) — GPU, `chat-server` (21,59$)\n```\n\nИтого 165,31$ + 5 440₽, а $HOME и $PATH — переменные',
    );

    expect(root.querySelector('katex-math, .katex')).toBeNull();
    expect(root.textContent).toContain('(116,64$) — GPU');
    expect(root.textContent).toContain('$HOME и $PATH');
  });

  test('keeps formulas', () => {
    const root = render('Площадь $S = a^2$, где $a$ — сторона, и \\(x + 1\\)');

    expect(root.querySelectorAll('.katex').length).toBe(3);
  });

  test('turns `---` under text into a rule', () => {
    const root = render('Текст\n---\nДальше');

    expect(root.querySelector('h2')).toBeNull();
    expect(root.querySelector('hr')).not.toBeNull();
  });

  test('keeps pipes in the code of table cells', () => {
    const root = render(
      '| A | B |\n|---|---|\n| `x | y` | 2 |\n| `a || b` | or |',
    );

    expect(
      [...root.querySelectorAll('td')].map((cell) => cell.textContent),
    ).toEqual(['x | y', '2', 'a || b', 'or']);
  });

  test('renders formulas without operators', () => {
    const root = render(
      'Функция $f(x)$ растёт, сложность $O(n)$, отрезок $AB$, получаем $2x$',
    );

    expect(root.querySelectorAll('.katex')).toHaveLength(4);
  });

  test('shows dollars in code as they are', () => {
    const root = render(
      'Пример:\n\n    echo $HOME\n    PHP: $user = 1;\n\nКоманда `echo\n$HOME` и цена 5$',
    );
    const code = [...root.querySelectorAll('code')].map(
      (node) => node.textContent,
    );

    expect(code[0]).toContain('echo $HOME');
    expect(code[0]).toContain('PHP: $user = 1;');
    expect(code[1]).toBe('echo $HOME');
    expect(root.textContent).not.toContain('\\');
    expect(root.textContent).toContain('цена 5$');
  });

  test('keeps dollars in link addresses', () => {
    const root = render('[Оплата](https://example.com/pay?sum=$5) и 10$');

    expect(root.querySelector('a')?.getAttribute('href')).toBe(
      'https://example.com/pay?sum=$5',
    );
  });

  test('closes loose bold next to prices and numbers', () => {
    const root = render('**Итого:**165,31$ в месяц\n\n2*3*4 и **Всего:**текст');

    expect(
      [...root.querySelectorAll('strong')].map((node) => node.textContent),
    ).toEqual(['Итого:', 'Всего:']);
  });

  test('keeps double asterisks of code as text', () => {
    const root = render(
      'Вызови g(**kwargs) или h(**opts), а f(x, **opts) потом g(**opts)',
    );

    expect(root.querySelector('strong')).toBeNull();
    expect(root.textContent).toContain('g(**kwargs) или h(**opts)');
    expect(root.textContent).toContain('f(x, **opts) потом g(**opts)');
  });

  test('drops a placeholder character the message had', () => {
    const root = render(`Символ ${TEXT_DOLLAR} из вставки и 5$`);

    expect(root.textContent).toContain('Символ  из вставки и 5$');
  });

  test('reads the source of a cite block', () => {
    expect(
      render('<cite>\n1) a\n2) b\n</cite>').querySelector('ol')?.dataset
        .delimiter,
    ).toBe(')');
    cleanup();
    expect(
      render('<cite>\n**Итого:**текст\n</cite>').querySelector('strong')
        ?.textContent,
    ).toBe('Итого:');
  });

  // Every closing tag used to look for its opening one through all the text.
  test('pairs many html tags fast', () => {
    const start = performance.now();
    render(`${'<i>'.repeat(4000)}${'</b>'.repeat(4000)}`);

    expect(performance.now() - start).toBeLessThan(3000);
  });

  test.each([
    '<details><summary>Changelog</summary>\n\n- v1.2.0 fix\n- v1.1.0 **new**\n\n</details>',
    '<details>\n<summary>Changelog</summary>\n\n- v1.2.0 fix\n- v1.1.0 **new**\n</details>',
  ])('renders a details block with markdown inside: %j', (text) => {
    const root = render(`До\n\n${text}\n\nПосле`);
    const details = root.querySelector('details');

    expect(details?.querySelector('summary')?.textContent).toBe('Changelog');
    expect(details?.querySelectorAll('li')).toHaveLength(2);
    expect(details?.querySelector('strong')?.textContent).toBe('new');
    expect(root.textContent).not.toContain('<details>');
    expect(root.textContent).not.toContain('</details>');
    expect(root.textContent).toContain('После');
  });

  test('renders a details block written as one html block', () => {
    const root = render(
      '<details><summary>Changelog</summary>\nVersion 2.1 adds tables.\n</details>',
    );

    expect(root.querySelector('summary')?.textContent).toBe('Changelog');
    expect(root.querySelector('details p')?.textContent).toBe(
      'Version 2.1 adds tables.',
    );
  });

  test('keeps an unclosed or attributed details block as text', () => {
    const unclosed = render('<details><summary>Changelog</summary>\n\n- a');
    expect(unclosed.querySelector('details')).toBeNull();

    cleanup();
    const attributed = render(
      '<details open onclick="x()"><summary>A</summary>\n\nb\n\n</details>',
    );
    expect(attributed.querySelector('details')).toBeNull();
    expect(attributed.textContent).toContain('<details open');
  });
});
