# Переход с 3.x на 4.0.0

Библиотека больше не использует styled-components: стили — готовый CSS, тема и масштаб — CSS-переменные. Внешний вид и классы `bh-…` оставшихся компонентов не изменились; классов удалённых частей (`bh-sidebar-buttons…`, `bh-preset-card__actions`, `bh-tooltip__column` и других) больше нет. Перестаёт работать всё, что держалось на styled-components: обёртка с масштабом, миксины, селекторы `${Часть}` и часть экспортов.

Приложение может остаться на styled-components: `styled(Badge)` по-прежнему добавляет компоненту свой `className`. Тему styled-компонентам приложение тогда задаёт само (см. «Тема»).

## Порядок действий

1. Обновить пакет и убрать `BothubStyleSheetManager`.
2. Подключить `@bothub-chat/ui/styles.css` первым в точке входа.
3. Исправить тему: `themeVar`, пропсы `ThemeProvider`, ширину колонки чата.
4. Заменить миксины и селекторы частей.
5. Если своих styled-компонентов не осталось, удалить `styled-components` вместе с его реестром для SSR.

Почти всё находит проверка типов. Не находит: селекторы строкой, `forwardedAs`, тему в styled-шаблонах, если типы `DefaultTheme` объявлены в приложении.

## Масштаб

```tsx
// было
<BothubStyleSheetManager variant="main">
  <BothubUIProvider globalStyle={{ scale: 'main' }}>…</BothubUIProvider>
</BothubStyleSheetManager>

// стало
<BothubUIProvider globalStyle={{ scale: 'main' }}>…</BothubUIProvider>
```

- Масштаб задаёт `BothubGlobalStyle scale="main"` (или `"dashboard"`). Без `scale` размеры остаются как написаны, в том числе у компонентов библиотеки.
- Styled-компоненты приложения `BothubStyleSheetManager` масштабировал тоже, теперь этого никто не делает. SCSS масштабирует PostCSS-плагин `@bothub-chat/ui/postcss-scale` ([как подключить](./scss-modules.md#scss-в-приложениях)). Остались styled-компоненты — перевести их в SCSS раньше обновления или писать `calc(var(--bothub-scale, 1) * 14px)` самому.
- `BothubMainScaleStyle` и `BothubDashboardScaleStyle` для своего глобального стиля удалены: вместо них `BothubGlobalStyle scale="…"` или свои `@media` с `--bothub-scale`.
- Переменной `--bothub-ui-scale-on` больше нет: выражения с ней заменить на `calc(var(--bothub-scale, 1) * Npx)`.

## Тема

| Было                                                                                                | Стало                                                                               |
| --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `<ThemeProvider cssVariables stableTheme>`                                                          | `<ThemeProvider>`: переменные есть всегда                                           |
| `<ThemeProvider sbMode>`, `StorybookGlobalStyle`                                                    | нет                                                                                 |
| `themeVar(theme, 'colors.base.white')`                                                              | `themeVar('colors.base.white')` — всегда `var(--bothub-colors-base-white)`          |
| значение цвета из темы (canvas, вычисления)                                                         | `getThemeValue(useTheme(), 'colors.base.white')` или `useTheme().colors.base.white` |
| `ThemeValueContext`, `themeCssVariablesKey`, `isThemeWithCssVariables`, `withThemeCssVariablesFlag` | нет                                                                                 |
| `ThemeProvider` из styled-components вокруг компонентов библиотеки                                  | `ThemeProvider` библиотеки: `useTheme` и цвета берутся только из него               |

`themeVar` возвращает ссылку на переменную, а не цвет: разобрать её на каналы (`colorToRgba`) нельзя. Полупрозрачный цвет — токен темы или своя переменная приложения.

`theme` в styled-шаблонах приложения библиотека больше не заполняет: `${({ theme }) => theme.colors…}` упадёт на `undefined`. Пока такие шаблоны есть, приложение ставит свой `ThemeProvider` из styled-components:

```tsx
import { ThemeProvider as StyledThemeProvider } from 'styled-components';

const StyledTheme = ({ children }) => (
  <StyledThemeProvider theme={useTheme()}>{children}</StyledThemeProvider>
);
```

### Ширина колонки чата

```tsx
// было: ThemeProvider из styled-components с другой темой
<StyledThemeProvider
  theme={{ ...theme, dashboard: { ...theme.dashboard, chat: { containerWidth: '760px' } } }}
>
  <Messages />
</StyledThemeProvider>

// стало
<ChatWidthProvider width="760px">
  <Messages />
</ChatWidthProvider>
```

Действует на `Messages` и `InputMessage` внутри. Пиксели следуют масштабу.

## Миксины

| Было                                                 | Стало (`@use '@bothub-chat/ui/scss' as bh;`)                                                                                                                         |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `adaptive({ merge: true, tablet, mobile })`          | `@include bh.tablet { … }`, `@include bh.mobile { … }`                                                                                                               |
| `adaptive({ desktop, tablet, mobile })`              | `bh.desktop`, `bh.tablet-only`, `bh.mobile`                                                                                                                          |
| `adaptive({ variant: 'dashboard', merge: true, … })` | `bh.dashboard-tablet`, `bh.dashboard-mini-tablet`, `bh.dashboard-mobile`                                                                                             |
| `adaptive({ variant: 'dashboard', … })`              | `bh.dashboard-desktop`, `bh.dashboard-tablet-only`, `bh.dashboard-mobile`; с `miniTablet` — `bh.dashboard-tablet-above-mini-tablet`, `bh.dashboard-mini-tablet-only` |
| `adaptive({ touch })`                                | `bh.touch`                                                                                                                                                           |
| `getTypographyStyles('h5')`                          | `@include bh.typography('h5')`                                                                                                                                       |
| `ScrollbarStyle`                                     | `@include bh.scrollbar`                                                                                                                                              |
| `messageRevealOnHover`                               | см. ниже                                                                                                                                                             |

`AdaptiveProvider` и `useAdaptive` остались.

То же, что `messageRevealOnHover`, — показывать только под мышью и с клавиатуры, на тач-экране всегда:

```scss
.reveal {
  @media (hover: hover) and (pointer: fine) {
    opacity: 0;
    transition: opacity 120ms ease-out;

    @media (prefers-reduced-motion: reduce) {
      transition: none;
    }
  }
}
```

Показывает такой элемент сама библиотека: ему нужен атрибут `data-message-reveal`.

## Части компонентов

Остались части, которыми пользуются приложения. Теперь это обычные компоненты: те же имена, классы, свои пропсы (`$isOpen`) и `as`.

| Компонент                                | Части                                                                                                                                                                                                                                                                                                                  |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Accordion                                | `AccordionStyled`, `AccordionHead`, `AccordionLabel`, `AccordionArrow`, `AccordionBody`, `AccordionBodyContent`                                                                                                                                                                                                        |
| Badge, BadgeProgress                     | `BadgeText`, `BadgeProgressText`, `BadgeProgressTextBold`                                                                                                                                                                                                                                                              |
| Breadcrumbs, Button, Checkbox            | `BreadcrumbsItem`, `ButtonText`, `CheckboxLabel`                                                                                                                                                                                                                                                                       |
| DescriptionCard                          | `DescriptionCardTitle`, `DescriptionCardText`, `DescriptionCardUlStyled`, `DescriptionCardLiStled`, `DescriptionCardLiContent`, `DescriptionCardButton`, `DescriptionCardButtonsWrapper`                                                                                                                               |
| Footer                                   | `FooterColumn`, `FooterColumnLabel`, `FooterLogoLink`, `FooterNav`, `FooterNavLink`, `FooterText`                                                                                                                                                                                                                      |
| Header                                   | `HeaderLogoLink`, `HeaderLangDropdownList`, `HeaderNavDropdownList`, `HeaderUserInfoAvatar`, `HeaderUserInfoItem`, `HeaderUserInfoList`                                                                                                                                                                                |
| ImageFullScreen                          | `ImageFullScreenAuthor`, `ImageFullScreenAuthorAvatar`, `ImageFullScreenAuthorName`, `ImageFullScreenAuthorTag`, `ImageFullScreenToolbar`                                                                                                                                                                              |
| Message                                  | `MessageAvatar`, `MessageButton`, `MessageFiles`, `MessageImageGrid`, `MessageTag`, `MessageTags`, `MessageTransaction`                                                                                                                                                                                                |
| Notification, PresetCard                 | `NotificationText`, `PresetCardFavoriteAction`, `PresetCardEditAction`, `PresetCardDeleteAction`                                                                                                                                                                                                                       |
| Поля                                     | `TextFieldLabel`, `TextFieldErrorText`, `TextAreaFieldBlock`, `TextAreaFieldTextArea`, `SelectFieldLabel`, `FileFieldLabel`, `RangeFieldRange`                                                                                                                                                                         |
| Referral                                 | `CreateReferralButton`, `ReferralCardWithdrawButton`, `ReferralCardTable`, `ReferralCardTableRow`, `ReferralCardTableHeadCell`, `ReferralCardTableCell`, `ReferralRadioGroup`, `ReferralRadioTable`, `ReferralRadioTableRow`, `ReferralRadioTableHeadCell`, `ReferralRadioTableCell`, `ReferralRadioTableSelectedCell` |
| Table, TariffCard, Tooltip, UploadedFile | `TableHead`, `TableBody`, `TableRow`, `TariffCardArrow`, `TooltipLabel`, `TooltipLabelBold`, `UploadedFileStatusChip`, `UploadedFileStatusChipText`                                                                                                                                                                    |

Всех остальных styled-частей и их типов пропсов нет, в том числе помеченных `@deprecated` в 3.x. Вместо них:

- **обёртка целого компонента** (`BadgeStyled`, `TableStyled`, `HeaderStyled`) — сам компонент;
- **содержимое слота** (`PresetCardActions`, `BlockToolbar`, `SidebarGroupsList`, кнопки сайдбара) — свой элемент со своими стилями. `PresetCardActions` и `BookmarkCardActions` ещё и появлялись под мышью, а на тач-экране были видны всегда. Теперь это правило приложения (карточке со `skeleton` действия не передавать):

  ```scss
  .actions {
    display: flex;
    gap: 14px;
    visibility: hidden;

    :global(.bh-preset-card):hover & {
      visibility: visible;
    }

    @include bh.touch {
      visibility: visible;
    }
  }
  ```

- **часть, стиль которой есть в библиотеке** (`TextAreaFieldLabel`, `TableCellText`, `TariffCardEnterpriseButton`) — обычный компонент с классом: `<Typography variant="input-sm" className="bh-text-area-field__label">`.

Нет и `MessageTable` с `MessageTableCell`: без частей строк они не складывались в таблицу. Таблицы в ответах рисует `MessageMarkdown`.

## Селекторы

Часть — не styled-компонент, поэтому `${BadgeText}` в шаблоне превратится в текст функции и сломает правило. Вместо неё — класс:

```scss
// было: ${BadgeText} { white-space: normal; }
:global(.bh-badge__text) {
  white-space: normal;
}
```

Класс — `bh-<компонент>__<часть>`, корень — `bh-<компонент>`. Всё, что есть, — в `@bothub-chat/ui/styles.css`.

| Часть                                                                | Класс                                                                       |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `AccordionHead`, `AccordionLabel`, `AccordionArrow`, `AccordionBody` | `bh-accordion__head`, `…__label`, `…__arrow`, `…__body`                     |
| `BadgeText`, `ButtonText`                                            | `bh-badge__text`, `bh-button__label`                                        |
| `FooterColumnLabel`                                                  | `bh-footer__column-label`                                                   |
| `ImageImg`                                                           | `bh-image`                                                                  |
| `MessageAvatar`, `MessageTransaction`                                | `bh-message__avatar`, `bh-message__transaction`                             |
| `MessageTag`                                                         | своего класса нет: `bh-badge` или свой `className`                          |
| `MessageButton`, `MessageFiles`                                      | `bh-message-button`, `bh-message-file__files`                               |
| `MessageImageStyled`, `MessageImageGrid`                             | `bh-message-components-image`, `bh-message-components-image-grid`           |
| `MessageMultilineCodeStyled`, `MessageMultilineCodeBody`             | `bh-message-components-code-multiline`, `…__body`                           |
| `ScrollbarContent`, `ScrollbarStyled`                                | `bh-scrollbar`, `bh-scrollbar__wrapper`                                     |
| `SelectFieldInput`                                                   | `bh-select-field__input`                                                    |
| `TextFieldBlock`, `TextAreaFieldBlock`, `FileFieldBlock`             | `bh-text-field__block`, `bh-text-area-field__block`, `bh-file-field__block` |

## `as` и `forwardedAs`

- Библиотека не знает `forwardedAs`: самой части передают `as`.
- У компонентов, в типах которых `as` не было, он работал только через `styled(Компонент)` с `forwardedAs`. Теперь у большинства (`TextField`, `Section`, `SidebarChat`, `MessageFile`, `Radio`, `Switch`, …) его нет: значение попадёт в DOM атрибутом.
- `as` у частей меняет элемент и оставляет класс: `<HeaderUserInfoItem as={Link} to="/profile">`. Типы пропсов — от того, что передано в `as`.
- Если в приложении своя обёртка вроде `part()`, которая сама разбирает `as`: часть библиотеки теперь функция, а не styled-компонент, и проверка `'styledComponentId' in target` её не узнает. У частей библиотеки есть поле `acceptsAs: true` — таким отдавать `as` дальше.
- В приложении, где ещё есть styled-components: `as` у `styled(Часть)` заменит часть целиком, и её класс пропадёт. Нужен `forwardedAs`: он дойдёт до части как `as`.

## Подключение CSS

`styles.css` приходит с первым использованным компонентом. Чтобы классы приложения побеждали, он должен стоять раньше них:

```ts
// первый импорт точки входа, в Next.js — корневого layout
import '@bothub-chat/ui/styles.css';
```

Перенос `style[data-styled]` в конец `<head>`, если он был, нужен, только пока в приложении есть свои styled-компоненты.

## Удаление styled-components

Пакета нет в `peerDependencies`. Когда импортов в приложении не осталось:

- `yarn remove styled-components`, вместе с `babel-plugin-styled-components` и `compiler.styledComponents` в `next.config.js`;
- убрать реестр для SSR: `ServerStyleSheet`, `useServerInsertedHTML`, `StyleSheetManager`. Тему, стили страницы и масштаб библиотека сама кладёт в HTML сервера — там, где стоит провайдер;
- убрать `styled.d.ts` с `DefaultTheme`: тип темы — `Theme` из библиотеки.

В HTML сервера `<style>` библиотеки стоит внутри разметки приложения. Если `renderToStaticMarkup` с `ThemeProvider` собирает документ для печати или файла, `<style>` попадёт и туда: провайдер для этого не нужен. Тест, который сравнивает `container.innerHTML` или берёт `firstChild` из `renderToString`, увидит его первым; в браузере эти стили — в `document.head`.
