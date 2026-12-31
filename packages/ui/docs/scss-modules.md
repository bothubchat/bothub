# Стили библиотеки: SCSS-модули

CSS компонентов собирается при сборке пакета в один файл `dist/styles.css`. В рантайме остаётся только склейка имён классов, тема и масштаб — CSS-переменные на `:root`. styled-components в пакете нет.

Как перейти с 3.x — [migration-4.md](./migration-4.md). Серверные компоненты React — [server-components.md](./server-components.md).

## Как устроен компонент

```
components/badge/
  index.tsx               разметка: обычные элементы с className
  styles.module.scss      стили
  styles.module.d.scss.ts имена классов для TypeScript, генерирует `yarn css:generate`
  class-names.ts          порядок CSS (голые импорты) и классы, которые зависят от пропсов
  parts.ts                части для приложений, если они есть
```

- **Вид зависит от пропса** — класс-модификатор: `variant="info"` → `.info`. Классы равны по силе, побеждает объявленный ниже.
- **Значение известно только в рантайме** (размер, цвет из пропса) — CSS-переменная или свойство в `style`. Класс от значения не зависит, новых правил на значение нет. Масштаб в `style` сборка не добавит: `scaleValue('width', '120px')` из `styles/scale/static.ts`.
- **Порядок CSS**: модуль, который перекрывает правила другого модуля при той же специфичности (Badge — цвет Typography), объявляет это голым импортом: `import '@/ui/components/typography/styles.module.scss'` в `class-names.ts`.
- **Картинки** — `url('./assets/grid.svg')` в модуле: сборка встраивает их в CSS. Не передавать через `style`: data URI окажется в HTML каждого элемента.
- **`@keyframes`** — в модуле, имя получает префикс модуля (`bh-skeleton__pulse`). Бесконечная анимация меняет только `opacity` и `transform`: `background` и `box-shadow` браузер перерисовывает в основном потоке на каждом кадре, пока элемент на странице. Второй цвет — псевдоэлемент поверх первого, анимируется его `opacity` (`skeleton/styles.module.scss`). Проверяет `build/scss.test.ts`. Анимация появления — `backwards`, а не `both`: пока она держит последний кадр, элемент остаётся отдельным слоем, и текст в нём без субпиксельного сглаживания.
- **Появление и закрытие** — `transition` в модуле и `useMountTransition` (`utils/useMountTransition.ts`): хук монтирует элемент, ставит начальный и конечный стиль и убирает элемент, когда он закрылся. react-spring не подключать к тому, что есть в шапке или открывается на любой странице (тултип, модалка, уведомление): это 14 КБ gzip в стартовом коде, `build/package.test.tsx` за этим следит.
- **Публичный API** — пропсы, `className`, `style`, `ref`. `className` приложения добавляется к классам компонента и побеждает их: CSS приложения подключается позже.

После правки `*.module.scss` или импортов — `yarn css:generate`: типы классов, `src/styles/css-modules.ts` (порядок) и партиалы `src/styles/scss`. Тест `build/scss.test.ts` упадёт, если файлы не обновлены.

### Имена классов

`components/badge/styles.module.scss`: `.root` → `bh-badge`, `.text` → `bh-badge__text`. Вложенная папка добавляется к блоку: `badge/progress/styles.module.scss` → `bh-badge-progress`. Имена читаемые и одинаковые во всех сборках: на них опираются перекрытия и тесты приложений, поэтому переименование класса — изменение публичного API.

### `part()`

Часть компонента, которую приложение рендерит само (`TextFieldLabel` в `label` поля), — элемент или компонент с классом модуля:

```tsx
import { part } from '@/ui/utils/part';

export const TextFieldLabel = part(Typography)({
  variant: 'input-sm',
  className: classes.label,
});

export const AccordionArrow = part(ArrowDownIcon)<{ $isOpen: boolean }>(
  ({ $isOpen }) => ({
    size: 24,
    className: getAccordionArrowClassName($isOpen),
  }),
);
```

- Свои пропсы части сильнее переданных, `className` складывается.
- Пропсы с `$` — для функции, в DOM не попадают.
- `as` меняет элемент, класс остаётся.
- У части есть поле `acceptsAs`: обёртка приложения, которая сама разбирает `as`, должна отдать его части, а не подставлять элемент вместо неё.

Новая часть нужна, только если её рендерит приложение. Селектору приложения достаточно класса: `:global(.bh-badge__text)`.

## `bh.*`

```scss
@use '@/ui/styles/scss' as bh; // в приложении: '@bothub-chat/ui/scss'

.root {
  color: bh.$tokens-interface-text; // var(--bothub-tokens-interface-text)
  padding: 12px; // масштаб добавит сборка
  z-index: bh.$z-index-modal;

  @include bh.tablet { … }
}

.title {
  @include bh.typography('body-m-medium');
}
```

| Что | Имена |
|---|---|
| Цвета и токены темы | `bh.$colors-gray-scale-gray2`, `bh.$default-colors-base-white`, `bh.$tokens-badge-background`. Опечатка — ошибка сборки |
| До ширины (узкий после широкого) | `bh.tablet` (1060px), `bh.mobile` (550px), `bh.dashboard-tablet` (1060px), `bh.dashboard-mini-tablet` (900px), `bh.dashboard-mobile` (600px) |
| Непересекающиеся диапазоны | `bh.desktop`, `bh.tablet-only`, `bh.dashboard-desktop`, `bh.dashboard-tablet-only`, `bh.dashboard-tablet-above-mini-tablet`, `bh.dashboard-mini-tablet-only` |
| Тач-экран | `bh.touch` |
| Шрифт варианта Typography | `bh.typography('h5')` |
| Полоса прокрутки страницы на своём элементе | `bh.scrollbar` |
| Константы темы | `bh.$tablet-max-width`, `bh.$header-height`, `bh.$z-index-modal`, … |

Источник значений — TypeScript: `src/theme`, `typography/variants.ts`. Новый цвет или токен — туда, затем `yarn css:generate`. Константы подставляются при сборке, тема приложения их не меняет; исключение — ширина колонки чата (`ChatWidthProvider`).

## Тема

- **`ThemeProvider`** ставит на `:root` все цвета и токены темы переменными `--bothub-…`. Стили читают только их, поэтому смена темы меняет переменные и не трогает CSS компонентов.
- **Вложенный `ThemeProvider`** оборачивает детей в `<div data-bothub-theme style="display: contents; --bothub-…">` с переменными, которые отличаются от внешних. Обёртка есть всегда, чтобы смена темы не перемонтировала детей. Селектор `parent > child` через неё не проходит, а внутри `<table>`, `<tr>`, `<ul>`, `<p>`, `<svg>` такой `div` недопустим: вложенный провайдер ставить снаружи.
- **Порталы библиотеки** рендерят вне обёртки и повторяют переменные вложенной темы сами. Порталы приложения (`createPortal`) — под темой корневого провайдера, поэтому тему приложения задаёт он.
- **Цвет в JS**: `themeVar('tokens.interfaceText')` → `var(--bothub-tokens-interface-text)` — для `style`, `fill`, пропсов вроде `color`. Настоящее значение (canvas, вычисления) — `getThemeValue(useTheme(), 'tokens.interfaceText')`.
- **`useTheme()`** — тема ближайшего `ThemeProvider`; вне провайдера бросает ошибку.

Стили страницы (`BothubGlobalStyle`), переменные темы и масштаб — обычные `<style>`: в браузере в конце `<head>`, в HTML сервера — там, где стоит провайдер, чтобы страница была в цветах темы до загрузки скриптов.

## Масштаб

`<BothubGlobalStyle scale="main">` (или `globalStyle={{ scale: 'main' }}` у `BothubUIProvider`) задаёт `--bothub-scale` по ширине окна. `main` ещё не даёт шрифтам стать меньше 12px, а высоте строки — меньше 16px; `dashboard` — своя сетка без минимумов. Вариант один на страницу. Без него размеры остаются как написаны.

Сборка переписывает длины в SCSS (`styles/scale/postcss.ts`, логика — `scaleValue()`):

| Написано | В CSS |
|---|---|
| `padding: 14px` | `calc(var(--bothub-scale, 1) * 14px)` |
| `font-size: 14px` | `max(calc(var(--bothub-scale, 1) * 14px), var(--bothub-ui-font-size-min, 0px))` |
| `height: 100vh` | `calc(var(--bothub-vh, 1vh) * 100)` |
| `1px`, `-1px`, `background`, `background-image` | без изменений |

`--bothub-scale` читается на самом элементе: блок с `--bothub-scale: 1.25` крупнее соседей. В ожиданиях тестов — `scaleValue('padding', '14px')`, а не готовая строка.

## Порядок CSS

**Внутри пакета.** Порядок модулей строит `build/css-order.ts`: голый импорт модуля обязателен, импорт другого компонента — тоже ребро (компонент перекрывает то, что рендерит), остальное по пути. Весь CSS — один файл: бандлеры не сохраняют порядок CSS разных модулей, когда разбивают код на чанки. Любой использованный компонент импортирует `styles.css`, бандлер берёт его один раз.

**Приложение и пакет.** Класс приложения и класс библиотеки равны по силе, побеждает тот, что позже в документе. Поэтому `import '@bothub-chat/ui/styles.css'` — первым в точке входа, раньше стилей приложения. Если библиотеку импортируют только ленивые чанки и этого импорта нет, её CSS придёт последним и перекроет приложение.

**Сбросы приложения** могут оказаться позже (admin импортирует `normalize.css` после библиотеки). Правила для `[type='button']` той же силы, что класс, поэтому обводка фокуса и `appearance` кнопок написаны с элементом: `button.root:focus-visible` (`e2e/app-reset.e2e.ts`). Каскадные слои не подходят: сброс без слоя перебил бы стили в слое.

## Браузеры

client и admin собираются для Chrome 87, Edge 88, Firefox 78 и Safari 14. Правило с неизвестным селектором браузер выбрасывает целиком, а скриншоты и e2e в свежем Chromium этого не покажут. В модулях нет `:where()`, `:is()`, `:has()` и списка внутри `:not()`: вместо них — класс состояния из `class-names.ts`. Проверяет `build/scss.test.ts`, исключения перечислены там же.

JS пакета — ES2020: `?.`, `??` и `...` в объектах остаются как есть (Chrome 80, Firefox 74, Safari 13.1), вспомогательных функций для старых браузеров нет. Приложению для браузеров старше нужно транспилировать `node_modules`; современнее ES2020 и часть зависимостей пакета (react-markdown).

Значение, которое браузер не знает, внутри `calc(… var())` не откатывается к предыдущему правилу, а сбрасывает свойство: проверка проходит при разборе, а падает при вычислении.

## SCSS в приложениях

```scss
@use '@bothub-chat/ui/scss' as bh;

.badge {
  padding: 4px 12px;

  :global(.bh-badge__text) {
    white-space: normal;
  }
}
```

```tsx
<Badge className={styles.badge}>…</Badge>
```

- **Масштаб** — PostCSS-плагин `@bothub-chat/ui/postcss-scale`. Берёт `.scss` вне `node_modules`: `styles.css` пакета уже с масштабом, обычный CSS (сбросы, шрифты) его не получает. Другие файлы — опция `include`.
- **`variant: 'main' | 'dashboard'`** — если весь сайт в одном варианте: минимум шрифта попадает в CSS числом, а не переменной, CSS короче.
- **Vite**: `yarn add -D sass`, `css: { postcss: { plugins: [bothubScale()] } }`. SSR: `ssr.noExternal: ['@bothub-chat/ui']` — Node не загружает `.css`.
- **Next.js**: `yarn add -D sass autoprefixer`, `postcss.config.js` с `module.exports = { plugins: ['@bothub-chat/ui/postcss-scale', 'autoprefixer'] }`: свой конфиг заменяет стандартный целиком. Работает и с Turbopack.
- **Тесты**: Vitest — `server.deps.inline: [/@bothub-chat\/ui/]`, Jest — `moduleNameMapper` для `\.css$`. Правил библиотеки в jsdom нет: проверять классы или добавить `styles.css` в `<style>` самому.

## Сборка

| Где | Что |
|---|---|
| `build/scss.ts` | `compileScss()`: Sass → CSS Modules → масштаб → картинки. `createViteCssOptions()` — то же для Storybook и Vitest |
| `build/rollup-scss.ts` | `dist/styles.css` в порядке `src/styles/css-modules.ts`, `dist/scss` для приложений |
| `scssBundle()` в `build/scss.ts` | Vite-плагин Storybook: CSS библиотеки одним файлом в том же порядке |
| `build/stories.ts` | SCSS из папок `stories` в пакет не попадает: для Storybook это обычные CSS-модули (`story-…`), они подключаются после стилей библиотеки, как CSS приложения |
| `build/round-paths.ts` | округляет `d` у `<path>` в иконках и логотипах: два знака после точки для `viewBox` от 16, три — для меньших. Исходники остаются такими, как их отдал дизайн. То же видит Storybook |
| `build/class-names.ts`, `build/css-order.ts`, `build/generate-scss.ts` | имена классов, порядок, `yarn css:generate` |

## Визуальная регрессия

Эталон — истории `src/stories/static-css`: каждый компонент во всех вариантах и состояниях, с перекрытиями, как их пишут приложения, и во вложенной теме. Новый вариант компонента — новая ячейка в его матрице.

```sh
npx playwright-core install chromium   # один раз
yarn build:sb -o <before>                          # develop
node scripts/visual/shoot.mjs <before> <shots-a>
node scripts/visual/shoot.mjs <before> <shots-b>   # второй раз: шум
yarn build:sb -o <after>                           # ветка
node scripts/visual/shoot.mjs <after> <shots-after>
node scripts/visual/diff.mjs <shots-a> <shots-b> <noise>
node scripts/visual/diff.mjs <shots-a> <shots-after> <diff>
```

- `shoot.mjs` снимает каждую историю в тёмной теме при 1280 px, матрицы `Static CSS/*` — в обеих темах, при 1280 / 900 / 375 px, статичным кадром и с CSS-анимациями, остановленными на 500 мс. Матрицы `… dashboard scale` — в другом варианте масштаба.
- Состояния: элемент с `data-vr-state="hover"` (несколько — через пробел) снимается с этими псевдоклассами, с `data-vr-target="<селектор>"` — его потомки.
- Полосы прокрутки headless Chromium скрывает: для них отдельный прогон с `--scrollbars`, в паре с таким же прогоном эталона.
- `diff.mjs` сравнивает с `threshold: 0`. Отличие, которое есть и между двумя эталонами, — шум; остальные переснять с `--only=<id> --settle=3000`.
- Скриншоты сопоставляются по `id` истории: переименование истории — это новая история без эталона.

Настоящие наведение, фокус и прокрутку проверяют [e2e-тесты](../e2e/README.md). Скорость — `node scripts/visual/bench.mjs develop=<before> branch=<after> --rounds=5`: маунт и перерисовка тысячи элементов каждого компонента. Разброс между запусками — до 10–20 %, сравнивать сборки из одного запуска.
