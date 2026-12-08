/*
 * Markdown models write that used to break the message: prices with `$`,
 * shell variables, lists, tables, document blocks for copying, HTML tags.
 * Shared by the regression test and the `MarkdownCorpus` story.
 */

export interface MarkdownCorpusCase {
  id: string;
  title: string;
  markdown: string;
  /** Formulas the text has; every other `$` is shown as text. */
  formulas: number;
}

const lines = (...text: string[]) => text.join('\n');

export const MARKDOWN_CORPUS: MarkdownCorpusCase[] = [
  {
    id: 'telegram-report',
    title: 'Отчёт для Telegram в блоке ```tg с ценами в $',
    formulas: 0,
    markdown: lines(
      'Ниже — короткая сводка для отправки:',
      '',
      '```tg',
      'Привет! Сводка по аудиту серверов (файл прикрепил). Потенциал экономии — **~77 800 ₽/мес.** (курс 84).',
      '',
      '❓ **Под вопросом — 19 330 ₽/мес.**',
      '• **gpu-box** (116,64$) — оставили ради GPU, сейчас там только сборки (мощностей с избытком).',
      '• **vpn-kz** (1 830₽) — VPN в KZ (недоступен из РФ).',
      '• **Без инфы и доступов:** `chat-server` (21,59$), `bots-prod` (21,59$), `misc` (5,49$).',
      '',
      '🕵️‍♂️ **Неизвестно — 43 570 ₽/мес.**',
      '• **Hetzner:** `web-old` (59,46$), `db-old` (47,02$), `api-old` (46,90$).',
      '',
      '📉 **Слишком много мощности — 12 815 ₽/мес.** *(без учёта gpu-box)*',
      '• **replay-prod** (4 480₽) — CPU/RAM в избытке, но кончается диск.',
      '',
      'Маякни, что рубим из первых двух блоков.',
      '```',
    ),
  },
  {
    id: 'prices-after-number',
    title: 'Цены с $ после числа без блока',
    formulas: 0,
    markdown: lines(
      'gpu-box (116,64$) — оставили ради GPU, vpn (1 830₽), chat-server (21,59$), misc (5,49$).',
      '',
      'Итого: **165,31$ + 5 440₽ / мес.** и ещё 10$, потом 20$. Диапазон 10–20$, 100$/мес.',
      '',
      '* **Пункт 1:** 165,31 $ × 84 + 5 440 ₽ = **19 326 ₽/мес.**',
    ),
  },
  {
    id: 'prices-before-number',
    title: 'Цены с $ перед числом',
    formulas: 0,
    markdown: lines(
      'Цена $10 и $20, скидка $5. Подписка $1,000.50/год, $100k всего, $ 30 с пробелом.',
      '',
      'Costs $5-10 for basic, 20$ for pro; $5/mo or 50$/yr.',
      '',
      '| Тариф | Цена |',
      '|---|---|',
      '| Basic | $10 |',
      '| Pro | 20$ |',
    ),
  },
  {
    id: 'shell-and-urls',
    title: 'Переменные shell и адреса с $',
    formulas: 0,
    markdown: lines(
      'Задай $HOME и $PATH, затем $USER_NAME и $API_KEY в .env.',
      '',
      'Путь $HOME/$USER, затем `echo $A-$B` и',
      '',
      '    export PATH=$HOME/bin:$PATH',
      '',
      'Ссылка <https://example.com/?q=$HOME&x=$5> и https://example.com/pay?amount=$5&cur=$',
    ),
  },
  {
    id: 'formulas',
    title: 'Формулы',
    formulas: 12,
    markdown: lines(
      'Инлайн: $E = mc^2$, $x$, $a_i + b_i$, \\(\\alpha + \\beta\\), равно $25$.',
      '',
      'Функция $f(x)$, сложность $O(n)$, отрезок $AB$.',
      '',
      '$$',
      '\\int_0^1 x^2 \\, dx = \\frac{1}{3}',
      '$$',
      '',
      '\\[ \\sum_{n=1}^{\\infty} \\frac{1}{n^2} = \\frac{\\pi^2}{6} \\]',
      '',
      'Цена 5$, а скорость $v_{ср} = S/t$ и $t_{\\text{общ}}$.',
    ),
  },
  {
    id: 'emphasis',
    title: 'Жирный, курсив, звёздочки и подчёркивания',
    formulas: 0,
    markdown: lines(
      'Серверы old_stolen_funds, reports_v2 и snake_case_name.',
      '',
      '**Итого:**текст сразу, **жирный** текст, ***жирный курсив***, 2*3*4 = 24.',
      '',
      '__подчёркнутый__ и _курсив_ и сло_во_внутри, ~5~ минут и ~~зачёркнуто~~.',
    ),
  },
  {
    id: 'lists',
    title: 'Списки: вложенность, 1), loose, код внутри',
    formulas: 0,
    markdown: lines(
      'Абзац сразу перед списком:',
      '- первый',
      '  - вложенный',
      '- второй',
      '',
      '1) скобка',
      '2) вторая',
      '',
      '9. девятый',
      '10. десятый',
      '',
      '    Второй абзац пункта.',
      '',
      '11. Следующий пункт',
      '    - вложенный маркер',
      '    ```bash',
      '    echo inside list',
      '    ```',
    ),
  },
  {
    id: 'headings-and-rules',
    title: 'Заголовки с разметкой и --- под текстом',
    formulas: 0,
    markdown: lines(
      '# H1 🚀 Заголовок',
      '## **Жирный заголовок** с `кодом`',
      '### 1. Раздел',
      '',
      'Первая часть ответа',
      '---',
      'Вторая часть ответа',
    ),
  },
  {
    id: 'tables',
    title: 'Таблицы с разметкой и | в коде',
    formulas: 0,
    markdown: lines(
      '| Слева | Центр | Код |',
      '|:--|:-:|---|',
      '| a **b** | *c* | `x | y` |',
      '| длинный текст в ячейке, который должен переноситься | ~~нет~~ | [ссылка](https://bothub.chat) |',
    ),
  },
  {
    id: 'documents',
    title: 'Блоки ```doc и ```result',
    formulas: 0,
    markdown: lines(
      '```doc',
      '# Договор',
      '',
      '## 1. Предмет',
      '1.1. Исполнитель обязуется оказать услуги.',
      '1.2. Стоимость 100$ в месяц и 200$ разово.',
      '',
      '_____________ / Подпись /',
      '```',
      '',
      '```result',
      'Короткий **результат** с [ссылкой](https://bothub.chat).',
      '```',
    ),
  },
  {
    id: 'html-and-code',
    title: 'HTML-теги, код и цитаты',
    formulas: 0,
    markdown: lines(
      'H<sub>2</sub>O, x<sup>2</sup>, <u>подчёркнуто</u>, a<b>c, <b>жирный</b>, задержка <5 мс.',
      '',
      'Инлайн `const a = 1` и `$HOME`.',
      '',
      '```ts',
      // The model's code, not a template of ours.
      // eslint-disable-next-line no-template-curly-in-string
      'const price = `${amount}$`; // **not bold**',
      '```',
      '',
      '> Цитата с ценой 116,64$ и 21,59$',
      '> - пункт',
    ),
  },
];
