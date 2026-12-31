# Серверные компоненты React

Иконки и компоненты без состояния рендерятся в React Server Components (Next.js App Router): серверный компонент импортирует их как обычно, и их код не попадает в браузер.

```tsx
// без 'use client'
import { Badge, Button, EyeIcon, Typography } from '@bothub-chat/ui';

export const Hero = () => (
  <>
    <Typography component="h1" variant="h1">Заголовок</Typography>
    <Badge icon={<EyeIcon />}>Новое</Badge>
    <Button component="a" href="/chat" startIcon={<EyeIcon />}>Открыть</Button>
  </>
);
```

`ThemeProvider`, `BothubGlobalStyle` и всё, у чего есть состояние, остаются в клиентском компоненте (`'use client'`) — например, в общем провайдере приложения. Он ставит CSS-переменные темы, которые читает и серверная разметка.

## Что работает на сервере

- все иконки и `Icon`;
- `Typography`, `Link`, `Breadcrumbs`, `Section`, `Container`, `Main`, `Footer`, `Background`, `Divider`;
- `Badge`, `BadgeProgress`, `UserTariffBadge`, `Chip`, `Button`, `DescriptionCard`, `ActionMessage`, `FileIcon`;
- `Logo`, `Loader`, `ThreeDotsLoader`, `Skeleton`;
- `StaticMarkdown` — готовый текст в markdown.

Список проверяет `build/package.test.tsx`: собирает пакет, рендерит каждую иконку и каждый компонент списка под `--conditions react-server` и сравнивает HTML с браузерным. Новый компонент без состояния — добавить в `build/package-test/elements.tsx`.

## Чем отличается от браузера

- **Обработчиков нет**: ни своих (`onClick`), ни внутренних. `enableTooltip` у иконки не действует, `DescriptionCard` не подсвечивается за курсором, а длинный текст `Chip` целиком виден в `title`, а не в тултипе.
- **`IconProvider` действует на иконки, которые видны в его JSX**: на любой глубине в `children` тегов и компонентов, до вложенного `IconProvider`. Иконку, которую компонент рендерит сам или получает другим пропсом, он не найдёт: ей размер и цвет передают пропсами. Не получает их и иконка, которую отрендерил сервер, от `IconProvider` клиентского компонента вокруг.
- **Обёртка иконки** (`part(EyeIcon)` приложения) — для библиотеки обычный компонент. `icon(…)` помечает её как иконку: `export const CardIcon = icon(part(EyeIcon)(styles.icon))`. Значение `IconProvider` приходит ей пропсом, поэтому обёртка передаёт иконке все пропсы. `Button`, в котором только такая обёртка, становится кнопкой-иконкой, как с самой иконкой.
- **`useTheme()` не знает темы страницы**: цвета и токены — `var(--bothub-…)`, остальное — как у стандартной тёмной темы. То, что компонент выбирает по `theme.mode`, рисуется как в тёмной: `PresetsBigIcon`, `SimpleGearIcon`, `LoaderCircularGradient2Icon`, `LogoNewYear`, `LogoHalloween`, `Button variant="primary-outline"`. На светлом сайте их рендерит клиентский компонент.

## `StaticMarkdown`

```tsx
<StaticMarkdown>{answer}</StaticMarkdown>
```

Готовый ответ с тем же HTML, что у `<MessageMarkdown forceMarkdown disableTyping>` вне сообщения: абзацы, заголовки, списки, таблицы, цитаты, ссылки, сноски, код. Отрендеренный на сервере, он не приносит в браузер ни react-markdown, ни код сообщений. Своё вместо элементов библиотеки — `componentsOverride`.

Чего он не делает: формулы остаются записью TeX, код не подсвечен и без кнопки копирования, блок ```` ```document ```` — обычный код, картинка — обычный `<img>`. Растущий текст показывает `MessageMarkdown`: `StaticMarkdown` на каждом рендере разбирает текст заново.

Подсвеченный код — `MessageMultilineCode` в клиентском компоненте. С `lazy` он загружает highlight.js и подсвечивает код, только когда до блока остаётся меньше экрана; до этого код виден простым текстом той же высоты. В чате `lazy` не нужен: при быстрой прокрутке код на кадр-другой был бы без подсветки.

## Как сделать компонент пригодным для сервера

- Контекст — `createSharedContext()` и `useSharedContext()` из `utils/server-context.ts`: у React на сервере нет `createContext`, а он вызывается уже при импорте.
- Свои обработчики — через `clientHandlers({ … })`: функцию нельзя передать в браузер.
- Цвет, который зависит от режима или схемы, — токен темы, а не ветка по `theme.mode`.
- `useState`, `useEffect`, `useRef` там нет; `useId`, `useMemo`, `useCallback`, `memo`, `forwardRef` есть.
