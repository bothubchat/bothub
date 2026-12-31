import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, waitFor } from '@testing-library/react';
import { MARKDOWN_CORPUS, TestProvider, customRender } from '@/ui/tests';
import { MessageMarkdown } from '..';
import { StaticMarkdown } from '.';

const lines = (...text: string[]) => text.join('\n');

// What the finished answers on the pages of a site have.
const texts: Record<string, string> = {
  paragraphs: lines(
    'Первый абзац.',
    'Вторая строка его.  ',
    'Третья<br>и четвёртая.',
    '',
    '',
    'Второй абзац с **жирным**, *курсивом*, ***обоими***, ~~зачёркнутым~~ и `кодом`.',
  ),
  headings: lines(
    '# Один',
    '## Два',
    '### Три',
    '#### Четыре',
    '##### Пять',
    '###### Шесть',
    '',
    'Заголовок',
    '=========',
    'Текст.',
    '',
    '---',
  ),
  lists: lines(
    '1. Первый',
    '   - вложенный',
    '     с продолжением',
    '   - второй вложенный',
    '2. Второй',
    '',
    '   Абзац во втором.',
    '',
    'Другой список:',
    '',
    '9) Девятый',
    '10) Десятый',
    '',
    '* [x] Готово',
    '* [ ] Не готово',
  ),
  table: lines(
    '| Слева | Центр | Справа |',
    '| :--- | :---: | ---: |',
    '| **а** | `b` | [c](https://example.com) |',
    '| 1 \\| 2 | <br> | 3 |',
  ),
  quotes: lines(
    '> Цитата',
    '> > вложенная',
    '>',
    '> - со списком',
    '',
    '<cite>Источник</cite>',
    '',
    '<details><summary>Подробнее</summary>',
    '',
    'Скрытый **текст**.',
    '',
    '</details>',
  ),
  links: lines(
    '[Сайт](https://example.com "title"), [якорь](#part), https://example.com,',
    '[по ссылке][ref] и mail@example.com.',
    '',
    '[ref]: https://example.com/ref',
  ),
  footnotes: lines(
    'Текст[^1] и ещё[^note].',
    '',
    '[^1]: Первая.',
    '[^note]: Вторая.',
  ),
  prices: 'От $10 до $20, 1 000 ₽ и 5 * 3 = 15, ~5 минут и ~10.',
  html: 'До <script>alert(1)</script> после & "кавычки" <b>тег</b>.',
  empty: '',
};

/** Footnotes have the id of the component. */
const withoutIds = (html: string) =>
  html.replace(/_[A-Za-z]+_[0-9a-z]+_/g, 'id');

const render = (element: React.ReactElement) =>
  withoutIds(
    renderToStaticMarkup(<TestProvider>{element}</TestProvider>),
  ).replace(/<style[^]*?<\/style>/g, '');

describe('StaticMarkdown', () => {
  afterEach(() => {
    cleanup();
  });

  const corpus = MARKDOWN_CORPUS.filter(
    ({ markdown, formulas }) => !formulas && !/^(```| {4})/m.test(markdown),
  ).map(({ id, markdown }) => [id, markdown]);

  test.each([...Object.entries(texts), ...corpus])(
    'has the HTML of a finished MessageMarkdown: %s',
    (_name, markdown) => {
      const html = render(<StaticMarkdown>{markdown}</StaticMarkdown>);

      expect(html).toContain('bh-message-markdown');
      expect(html).toBe(
        render(
          <MessageMarkdown
            forceMarkdown
            disableTyping
          >
            {markdown}
          </MessageMarkdown>,
        ),
      );
    },
  );

  test('there are texts of the corpus without code and formulas', () => {
    expect(corpus.length).toBeGreaterThan(3);
  });

  test('code is a block without the toolbar and the highlighting', async () => {
    await import('../../components/code/multiline/content/highlighted');
    const markdown = lines(
      '```ts',
      'const a = "<b>";',
      '',
      'const c = 1;',
      '```',
    );
    const { container } = customRender(
      <>
        <StaticMarkdown>{markdown}</StaticMarkdown>
        <MessageMarkdown
          forceMarkdown
          disableTyping
          components={{ code: { onlyCode: true } }}
        >
          {markdown}
        </MessageMarkdown>
      </>,
    );
    await waitFor(() =>
      expect(container.querySelector('code.hljs')).not.toBeNull(),
    );
    const [first, second] = Array.from(
      container.querySelectorAll('.bh-md-pre'),
    );
    const outline = (root: Element) =>
      Array.from(root.querySelectorAll('*:not(code *)'), (element) => [
        element.tagName,
        element.tagName === 'CODE' ? '' : element.className,
      ]);

    expect(outline(first)).toEqual(outline(second));
    expect(first.textContent).toBe('const a = "<b>";\n\nconst c = 1;');
    expect(second.textContent).toBe(first.textContent);
    expect(first.querySelector('code')).toHaveClass(
      'bh-message-components-code-multiline-content__plain',
      'ts',
    );
    expect(first.querySelector('button')).toBeNull();
  });

  test('a picture is an image, formulas stay as they are written', () => {
    const html = render(
      <StaticMarkdown>
        {'![Кот](https://example.com/cat.png)\n\n$$x^2$$'}
      </StaticMarkdown>,
    );

    expect(html).toContain(
      '<img src="https://example.com/cat.png" alt="Кот"/>',
    );
    expect(html).toContain('$$<br/>x^2<br/>$$');
  });

  test('`componentsOverride` replaces the elements', () => {
    expect(
      render(
        <StaticMarkdown componentsOverride={{ h1: 'h2' }}>
          # Title
        </StaticMarkdown>,
      ),
    ).toContain('<h2>Title</h2>');
  });
});
