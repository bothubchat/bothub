# SCSS-модули вместо styled-components

Компоненты библиотеки по одному переводятся со styled-components на SCSS-модули. CSS собирается при сборке пакета в обычные `.css`-файлы, а в рантайме остаётся только склейка имён классов. Публичный API и внешний вид не меняются. Смешанный режим работает: переведённые и styled-компоненты живут рядом, волны выпускаются отдельно. Когда переведены все компоненты, styled-components уходит из `peerDependencies` (мажорная версия), и тот же подход переносится в приложения.

Подход повторяет пилот на vanilla-extract (ветка `feat/zero-runtime-css-pilot`, `docs/zero-runtime-css.md`): тема на CSS-переменных, мост масштаба, публичные styled-части, порядок CSS, визуальная регрессия. Отличается язык. SCSS выбран потому, что CSS из шаблонов styled-components переносится почти без правок, Next.js поддерживает Sass и CSS Modules сам (в том числе Turbopack), масштаб добавляет сборка, а не обёртка `scaled()` вокруг каждого значения, и `@media` остаются там, где написаны.

## Что переведено

| Компонент | Классы | Примечания |
|---|---|---|
| Divider | `bh-divider`, `bh-divider__container` | |
| Skeleton | `bh-skeleton`, `__rounded` / `__circular` / `__rectangular` | размеры и цвета — CSS-переменные из `style`, классов на значение нет |
| Typography | `bh-typography`, `__left` / `__center` / `__right`, `__full-width`, `__h1`, `__body-m-medium`, … | `typographyClassName` для селекторов; миксин `getTypographyStyles` экспортируется из корня пакета |
| Badge | `bh-badge`, `__info` … `__success`, `__brick`, `__skeleton`, `__text`, `__placeholder` | `BadgeText` — styled-обёртка с `componentId: 'bh-badge__text'`; `BadgeStyled`, `BadgeSkeleton` — `@deprecated` |
| **Волна 1** | | |
| Icon | `bh-icon`, `__size-10` … `__size-64` | частые размеры — классы, которые задают `--bothub-icon-size` (без inline-стиля: короче HTML, браузер делит вычисленный стиль между одинаковыми иконками), остальные — та же переменная через `style` (`scaleValue`); `iconClassName` для селекторов; `IconStyled` — `@deprecated` со старыми правилами |
| Avatar | `bh-avatar`, `__rounded`, `__image`, `__background`, `__size-16` … `__size-96` | размер — так же, как у Icon: класс для частых размеров, иначе `--bothub-avatar-size` через `style` |
| Image | `bh-image` и модификаторы размеров, скелетона, скрытия | `ImageImg` — обёртка с `componentId: 'bh-image'` (селектор в nextjs-client); `ImagePicture`, `ImageSource`, `ImageSkeleton` — `@deprecated`. Брейкпоинты `<source media>` остаются в JS (атрибуты HTML) |
| Loader, ThreeDotsLoader | `bh-loader`, `bh-loader-three-dots-loader` | цвета спиннера — правила CSS вместо атрибутов из `useTheme`; keyframes точек — одни на модуль |
| Progress | `bh-progress`, `__line`, `__track`, `__filled`, … | |
| DateBadge | `bh-date-badge`, `__text` | |
| Chip | `bh-chip`, `__default` / `__input`, `__includes`, `__text` | `ChipStyled`, `ChipIncludes`, `ChipText`, `ChipDeleteButton` — `@deprecated`; **`ChipImage` остаётся styled** (его перекрывает styled-правило скелетона Image) — до волны с Image-скелетоном |
| Container, Section, Background | `bh-container`, `bh-section`, `bh-background` | картинки — `url()` в SCSS, встраиваются в CSS сборкой |
| Block | `bh-block` и части | 8 `adaptive()` → `bh.*`, `block/styles.test.tsx` сверяет медиазапросы с `adaptive()`; части — `@deprecated`-обёртки; **`BlockBodyScrollbarWrapper` остаётся styled** (перекрывает styled-правило Scrollbar) — до волны 2 |
| Main, Form, FormText, FormButtons | `bh-main`, `bh-form`, `__text`, `__buttons` | были самими styled-компонентами, стали обычными: `${Main}` как селектор, `.attrs` и `as` у обёртки больше не работают (в client, admin, nextjs-client таких мест нет), `styled(Form)` работает |
| Link | `bh-link`, `__left` / `__center` / `__right`, `__full-width` | `as` (роутерные ссылки) работает напрямую и через `forwardedAs` |
| Breadcrumbs | `bh-breadcrumbs`, `__item`, `__link`, `__separator` | `BreadcrumbsItem` — styled-обёртка с `componentId: 'bh-breadcrumbs__item'` (nextjs-client: `styled(BreadcrumbsItem)`, `.attrs({ component })`) |
| Stepper, ActionMessage | `bh-stepper`, `bh-action-message` | |
| Logo, LogoNewYear, LogoHalloween | `bh-logo`, `bh-logo-new-year`, `bh-logo-halloween` | размеры — CSS-переменные через `style` (`scaleValue`); заливки SVG по-прежнему из `useTheme` (зависят от схемы, режима и `isBright`) — компоненты остаются клиентскими |
| **Волна 2** | | |
| Button | `bh-button`, вариант, `__interactive` / `__inactive`, размеры, `__rounded`, `__full-width`, `__colored`, `__outline-light`, `__label` | `cachedStyles` больше не нужен; keyframes обводки — одна пара на вариант, цвет из переменных темы. `ButtonText` — обёртка с `componentId: 'bh-button__label'` (client: `${ButtonText}`, nextjs-client рендерит её), `ButtonStyled` — `@deprecated`, но `componentId: 'bh-button'`. Правила светлой темы у `primary-outline` — класс по `theme.mode`: в тёмной теме правила нет, токеном это не выразить |
| AdaptiveButton | `bh-adaptive-button` | `adaptive()` → `bh.mobile`, `bh.desktop` + `bh.tablet-only` |
| Tooltip | `bh-tooltip` и части, `bh-tooltip-arrow` | позиционирование по-прежнему из JS; `contentWidth` — `--bothub-tooltip-content-width` (`scaleValue`). `TooltipLabel`, `TooltipLabelBold`, `TooltipImage` — обёртки с `componentId` = класс; остальные части — `@deprecated` |
| Scrollbar, ScrollbarShadow | `bh-scrollbar` (прокручиваемый элемент), `__wrapper`, `__shadows`, `__size-0/5/6`, `bh-scrollbar-shadow` | частые размеры — классы, остальные — `--bothub-scrollbar-size` через `style`. `ScrollbarStyled`, `ScrollbarContent`, `ScrollbarShadows` — обёртки (nextjs-client: `> ${ScrollbarContent}`); миксин `ScrollbarStyle` — из корня пакета |
| Tab, Tabs, MenuTabs, ScrollableTabs | `bh-tab`, `bh-tab-list`, `bh-menu-tabs`, `bh-scrollable-tabs` | объекты теней — константы модуля: контекст Scrollbar не меняется при перерисовке |
| Block (полоса прокрутки тела) | `bh-block__body-scrollbar` | остаток волны 1 |
| Checkbox, Radio, Switch, Pagination, SwitcherSelect | `bh-checkbox`, `bh-radio`, `bh-switch`, `bh-pagination`, `bh-switcher-select` | `checkedColor` — единственный inline-стиль Checkbox; галочка красится модулем (`tokens.accentIcon`). `CheckboxLabel` — обёртка (admin, nextjs-client) |
| Accordion | `bh-accordion` и части | части — обёртки с `componentId` = класс: client собирает свой аккордеон из них и пишет `${AccordionHead}[aria-expanded='true'] + ${AccordionBody}` |
| Chip (картинка) | `bh-chip__image` | остаток волны 1 |
| Portal, Backdrop, Modal, ModalWindow, Drawer | `bh-portal`, `bh-backdrop`, `bh-modal`, `bh-modal-modal-window`, `bh-drawer` | `PortalElement` — обычный `div` с классом и `id="bothub_portal"`; Portal ищет `.bh-portal`, затем `#bothub_portal`. Внутри вложенного `ThemeProvider` Portal оборачивает детей в такую же `display: contents`-обёртку с его переменными (см. «Тема») |
| TextField, TextAreaField, FileField, DropzoneField, RangeField | `bh-text-field`, `bh-text-area-field`, `bh-file-field`, `bh-dropzone-field`, `bh-range-field` | состояния — классы (`__block-clearable`, `__block-hoverable`), а не `:where(:not(.state))`: см. «Браузеры приложений». Используемые приложениями части (`TextFieldLabel`, `TextFieldErrorText`, `TextAreaFieldBlock`, `TextAreaFieldTextArea`, `FileFieldLabel`) — обёртки; `styled(Slider)` в RangeField — это rc-slider, переведён |
| **Волна 2б** | | |
| SelectField | `bh-select-field` (поле), `bh-select-field-select-modal` и модули списка, опций, групп | модалка остаётся `animated.div`, позиция и ширина — из `useSelectField`. `SelectFieldInput` (`${SelectFieldInput}` в client и nextjs-client) и `SelectFieldLabel` (admin) — обёртки; остальные части — `@deprecated`. Цвета образцов и `modalWidth` — CSS-переменные через `style` |
| LangSwitcher, BadgeSelectDropdown | `bh-lang-switcher`, `bh-badge-select-dropdown` | перекрывают SelectField голым импортом его модуля |
| **Волна 3** | | |
| Header | `bh-header` и 17 вложенных модулей (nav, menu, menu-nav, multi-level-menu, lang-dropdown, user, user-info) | вариант и раскладки по ширине — классы. Блокировка прокрутки под открытым меню — атрибут `data-bothub-header-menu-open` на `body` (`menu/body-lock.ts`) вместо `createGlobalStyle`. Части, которые рендерят приложения (`HeaderLogoLink`, `HeaderNavDropdownList`, `HeaderLangDropdownList`, `HeaderUserInfoList`), — обёртки |
| Footer | `bh-footer`, `bh-footer-mobile` | `FooterNavLink`, `FooterLogoLink`, `FooterColumn`, `FooterText` … — обёртки (nextjs-client: `as={SharedLink}`, `styled(FooterNavLink)`) |
| Banner (4) | `bh-banner-black-friday`, `bh-banner-bothub-app` и `-mini` | картинки остаются `<img>` |
| Referral, Tariff, Preset, Bookmark | `bh-referral-*`, `bh-tariff-*`, `bh-preset-*`, `bh-bookmark*` | цвет полосы карточки — CSS-переменная через `style`. Части, которые рендерит client (`ReferralCardTable`, `CreateReferralButton`, `TariffCardEnterpriseButton`, `PresetCardActions` …), — обёртки |
| DeveloperKey, Description, Notification, Table, UploadedFile, ImageFullScreen, Prompt | `bh-developer-key*`, `bh-description-card*`, `bh-notification*`, `bh-table*`, `bh-uploaded-file`, `bh-image-fullscreen*`, `bh-prompt-*` | свечение DescriptionCard за указателем — правило модуля, тема в JS не читается. Селекторы таблицы ссылаются на классы ячеек через `:global(.bh-table-cell…)`, тест проверяет, что они есть |
| Datepicker, ColorPicker, Slider, RangeSettings, Menu, MenuDropdown | `bh-datepicker-ui-calendar`, `bh-color-picker*`, `bh-slider`, `bh-range-settings`, `bh-menu`, `bh-menu-dropdown*` | токены `sliderArrowStroke`, `surfaceFieldText` вместо веток по теме в JS |
| **Волна 4** | | |
| Message (основа) | `bh-message`, `bh-message-actions*`, `-list`, `-scroll-button`, `-versions`, `-timestamp`, `-copy`, `-button*` | классы вариантов — таблицы, а не сборка при рендере; цвет без имени — `--bothub-message-background` через `style`. `MessageAvatar`, `MessageTag`, `MessageButton` и остальные части — обёртки (client: `${MessageAvatar}`, `styled(MessageTag)`); миксин `messageRevealOnHover` — в `mixin.ts` |
| Message (markdown) | `bh-md-*` на узлах, `bh-message-markdown`, `bh-message-components-*`, `bh-message-reasoning-block`, `bh-message-search-results` | вариант и цвет — классы контейнера, поэтому разобранные блоки общие для сообщений. `cachedStyles` удалён |
| Message (медиа) | `bh-message-video*`, `-music`, `-voice`, `-file` | прогресс, буфер и громкость — CSS-переменные, как раньше |
| InputMessage | `bh-input-message` | высоту поля по-прежнему считает JS |
| Sidebar | `bh-sidebar*` (12 модулей) | цвета темы больше не читаются напрямую |
| ThemeCards, ThemeSchemes, ThemeSwitcher, ThemePreview | `bh-theme-*` | ThemeButton ставит на превью 8 переменных показанной темы, портал подсказок их повторяет |
| BadgeProgress | `bh-badge-progress` | пропущен в прошлых волнах |

Не загружают styled-components и не используют хуков (проверено по импортам `dist`), то есть рендерятся в React Server Components: Typography, Skeleton, Divider, Loader, Progress, Container, Section, Background, Main, Form, Link. DateBadge использует только `useMemo`. Icon, Avatar, Badge, Image, Chip, Block, Stepper, ActionMessage и логотипы читают контексты (иконок, темы, тултипа) — они клиентские независимо от стилей. Компоненты волны 2 интерактивные (хуки, контексты), то есть клиентские; их совместимые styled-обёртки пока загружают styled-components — до удаления `@deprecated`-частей.

## Итог волны 0

| Что проверяли | Результат |
|---|---|
| Скриншоты: 342 истории Storybook, у матрицы `Static CSS/*` — обе темы × 1280/900/375 px × статичный кадр и середина CSS-анимации, масштабы `main` и `dashboard` (441 кадр на сборку, эталон — `develop` с теми же историями, снят дважды) | 406 кадров совпали сразу. 35 отличий: после паузы 3 с совпадают или отличаются и между двумя эталонами (спиннеры и анимации на JS, две истории, которые падают и на `develop`, — у них в стеке другие порт и хэши чанков). Все кадры матрицы совпадают попиксельно |
| Next.js 15 (фикстура пилота), production: вычисленные стили против той же фикстуры на `dist` из `develop` | Совпадают: шрифты с масштабом (h1 39,1/51 px при 1280), Skeleton 120×34 r 3,4, Divider, Badge, перекрытия `styled(Typography)` и `styled(Badge)` (в том числе после клиентской навигации). `<link>` библиотеки перед `style[data-styled]`. Главная страница — серверный компонент без `'use client'` |
| Chromium, production Storybook, `Static CSS/Bench`: 1000 элементов, маунт / перерисовка с новыми пропсами, мс (медиана, сборки по очереди) | Typography 8,0 → 6,3 / 7,6 → 4,8; Badge 11,7 → 8,6 / 10,9 → 4,8; Divider 3,6 → 3,3 / 2,9 → 1,9; Skeleton 42–44 → 47–50 / 28–30 → 32–33 (см. ниже) |
| `yarn test` / `yarn typecheck` / `yarn lint` / `yarn build` | 920 тестов, ошибок типов и линтера нет (старые 6 предупреждений), сборка проходит |

**Skeleton медленнее на 10–15 %** в синтетике из 1000 одновременно анимированных скелетонов (~5 мкс на элемент при маунте). Это не JS и не число классов (проверено отдельным замером CSS без React: два класса вместо одного ничего не стоят). Остаётся разрешение CSS-переменных в элементе с работающей CSS-анимацией: цвета темы через `var()` (так же было бы в `develop` с `cssVariables`) и выключатель масштаба. Выключатель уйдёт в волне 5 — тогда перемерить.

Найдено и исправлено по пути:

- **CSS в `dist` не должен называться `*.module.css`**: Next.js (webpack) и Vite считают такой файл CSS-модулем и переименовывают его классы ещё раз (`styles_bh-typography__h1__3Jf62`), стили не применяются. Плагин выпускает `styles.css`.
- **Глобальные стили корневых провайдеров** (`:root`-переменные `ThemeProvider`, выключатель масштаба `BothubStyleSheetManager`) — мемоизированные элементы. `createGlobalStyle` в styled-components 6 удаляет и заново вставляет свои правила при каждом рендере (эффект зависит от объекта пропсов), а это пересчёт стилей всей страницы.

## Итог волны 1

| Что проверяли | Результат |
|---|---|
| Скриншоты: 378 историй (861 кадр: матрицы 4 групп + обе темы × 3 ширины × кадр анимации), эталон — волна 0 с теми же историями, дважды | 826 кадров совпали сразу; 35 отличий: 28 есть и между эталонами, 7 после паузы 3 с совпадают или тоже шумят между эталонами. Реальных отличий 0 |
| Chromium, `Static CSS/Bench`, 1000 элементов, маунт / перерисовка с новыми пропсами, мс | Icon 9,4 → 8,3 / 5,8 → 5,0; Avatar 29,8 → 25,6 / 23,4 → 21,8; Chip 13,5 → 9,6 / 11,6 → 6,6; Loader 24,0 → 23,8 / 4,0 → 2,4; Link 6,8 → 5,8 / 7,1 → 8,4 |
| `yarn test` / `typecheck` / `lint` / `build` | 1060+ тестов, без ошибок |

**Link медленнее при перерисовке, если меняется его inline-стиль** (+1,3 мкс на ссылку): пересчёт `font-size`/`line-height` с выключателем масштаба (три переменные вместо одной у stylis). Маунт быстрее; уйдёт вместе с выключателем в волне 5.

**Inline-размеры — только для редких значений.** Сначала Icon и Avatar задавали размер каждому элементу через `style`: перерисовка 1000 иконок стала 5,8 → 10,3 мс, аватаров 23,4 → 32,7 мс (элементы с уникальным inline-стилем не делят вычисленный стиль), а в HTML каждой иконки добавлялось ~90 байт. Классы частых размеров это исправили. Тот же приём — для любого компонента, который рендерится сотнями.

## Итог волны 2

| Что проверяли | Результат |
|---|---|
| Скриншоты: 454 истории, 1773 кадра (матрицы 9 групп в обеих темах × 1280/900/375 px × кадр анимации; в матрицах волны 2 — принудительные `:hover`, `:focus-visible`, `:active`, `:focus-within`), эталон — волны 0–1 с теми же историями, дважды | 1637 кадров совпали сразу. 136 отличий: 74 шумят и между эталонами, 62 пересняты с паузой 3 с, по два раза каждая сборка. Реальное отличие одно — подпись Divider (ниже), исправлено. Остаются 10 кадров по 1–41 пикселю с разницей 1–2 из 255 (сглаживание краёв) |
| Вычисленные стили каждого элемента и `::before` / `::after` в 42 историях, которые шумят на скриншотах, с теми же принудительными состояниями | Совпадают. Отличаются только имена keyframes, углы вращающихся спиннеров, решётка Block (в эталоне — файл, в ветке — data URI той же картинки) и `color` / `fill` у svg галочки Checkbox (галочку красит модуль, на экране то же) |
| Полосы прокрутки (`--scrollbars`): Scroll, Overlay, Block, Sidebar, список сообщений, таблица, 470 кадров | 4 отличия сверх шума: 1–16 пикселей с разницей 1 из 255 на краю ползунка |
| Next.js 15 (фикстура волны 0) с одним `styles.css` | Один `<link>` библиотеки перед `style[data-styled]` после SSR и клиентской навигации; вычисленные стили совпадают с волной 0 |
| Chromium, `Static CSS/Bench`, 1000 элементов, маунт / перерисовка, мс, два прогона (5 и 7 раундов) | Button 31 → 27 / 42 → 40; Checkbox 34 → 25 / 24 → 13; Radio 22 → 15 / 17 → 7; Switch 23 → 18 / 38 → 30; Tab 16 → 9 / 26 → 22; TextField 34 → 18 / 28 → 10. Компоненты волн 0–1 — как были (у Skeleton 40–55 мс в обеих сборках: разброс между прогонами) |
| `yarn test` / `typecheck` / `lint` / `build` | 1264 теста, без ошибок |

Найдено и исправлено по пути:

- **Порядок CSS между модулями** держался на удаче: сборщики его не сохраняют (см. «Порядок CSS»). Теперь весь CSS — один файл в порядке, который строит `yarn css:generate`.
- **Divider** красил дочерний Typography (`& *`), не объявив зависимость: в общем файле его CSS оказался раньше, подпись стала белой. Голый импорт модуля Typography, тест порядка.
- **В Next.js не приходил CSS**, пока его импортировал только `index.js`: webpack обходит реэкспортирующий модуль без побочных эффектов. Теперь `styles.css` импортирует модуль классов каждого компонента.
- **Скриншоты не показывали полос прокрутки** (headless Chromium их скрывает): `shoot.mjs --scrollbars`.

## Итог волн 2б и 3

| Что проверяли | Результат |
|---|---|
| Скриншоты: все истории и матрицы 14 групп, 3153 кадра, эталон — волна 2 с теми же историями, дважды | 2823 кадра совпали сразу, 234 отличия сопоставимы с разницей между двумя эталонами. Из 96 остальных 75 — сглаживание краёв (до 4 из 255), одна история — список токенов (добавились два), остальные пересняты с паузой 3 с: спиннеры, текст, который печатается сам, две истории, которые падают на обеих сборках. Реальных отличий 0 |
| Playwright (`yarn test:e2e`), 352 теста: клики, наведение, клавиатура, ввод, перетаскивание, оверлеи — на сборках `develop` и ветки | Chromium: 321 и 351 прошли, 0 упали (30 тестов `styles.css` только для ветки, один только для Firefox). 640 состояний сравнены: на экране отличий нет, 23 — вычисленный цвет svg галочки Checkbox (на экране то же). Firefox: одни и те же 13 тестов падают на обеих сборках, видимых отличий нет |
| Next.js 15: страницы волны 0 и новая с Header, SelectField, Table, PresetCard, UploadedFile, Footer и перекрытиями `styled()` | HTML с сервера и после гидратации: вычисленные стили 167 элементов совпадают с `dist` из `develop`, ошибок в консоли нет, перекрытия побеждают. JS страницы 189 → 182 КБ |
| Chromium, `Static CSS/Bench`, маунт / перерисовка, мс (5 раундов) | SelectField (200) 15,1 → 13,0 / 7,4 → 6,0; Table (1000 ячеек) 8,4 → 7,6 / 8,2 → 6,4; PresetCard (200) 10,8 → 8,4 / 10,0 → 6,4; UploadedFile (200) 18,1 → 16,1 / 9,1 → 6,8. Компоненты волн 0–2 — как были |

Найдено и исправлено по пути:

- **`:where()`, `:has()`, список в `:not()`** не работают в браузерах, для которых собираются client и admin: в Chrome 87 кнопка очистки TextField и SelectField не появлялась бы, под открытым меню Header прокручивалась бы страница. Скриншоты этого не видят (см. «Браузеры приложений»).
- **`normalize.css` после кита** (admin) перебивал обводку фокуса Tab и SwitcherSelect в Firefox.
- **Порталы мимо `Portal`** (Drawer, Datepicker, ColorPicker, шторка действий) внутри вложенного `ThemeProvider` брали цвета корня.
- **`rollup --watch`** падал на второй сборке: плагин сбрасывал CSS модулей, которые Rollup брал из кеша.
- **Относительные импорты** (`../typography`) не учитывались в порядке CSS.

## Итог волны 4

| Что проверяли | Результат |
|---|---|
| Скриншоты: все истории и матрицы всех групп, 5073 кадра, эталон — `develop` с волнами 0–3 и теми же историями, дважды | 4425 кадров совпали сразу, 353 отличия сопоставимы с разницей между двумя эталонами, 108 — намеренные (ThemeButton, ниже). 187 пересняты с паузой 3 с: 160 совпали, 13 — сглаживание (до 8 из 255), остальные — спиннеры, 3 пикселя сглаживания, список токенов (добавились новые) и две истории, которые падают на обеих сборках. Непредвиденных отличий 0 |
| Playwright (`yarn test:e2e`), 519 тестов на итоговой сборке, Chromium | 518 прошли, 0 упали, 1 только для Firefox. Состояния до и после отличаются только у ThemeSchemes |
| То же в Firefox | одни и те же 25 тестов падают на обеих сборках, из 1030 состояний отличаются 6, все — ThemeSchemes |
| client на `develop` с этой сборкой: 60 экранов (главная, чат, набор, меню, выбор модели, настройки; 375–1920 px, обе темы) | отличий на глаз нет (сглаживание логотипа, до 32 из 255), колонка чата 1000 и 760 px, как была |
| Типы и unit-тесты client, admin и nextjs-client с этой сборкой | типы — ошибок нет. admin: 3864 прошли. nextjs-client: 5 падают, те же, что и с китом из `develop`. client: 4 падают, потому что читают CSS в jsdom (см. «Что меняется у потребителей»), e2e — как с китом из `develop` |
| Chromium, `Static CSS/Bench`, маунт / перерисовка, мс | 200 сообщений 263,8 → 204,4 / 108,4 → 75,7; 200 кусочков ответа в ленте из 41 сообщения 104,5 → 81,5; Video (100) 54,9 → 43,7 / 19,7 → 6,9; Voice (200) 72,3 → 60,6 / 9,6 → 7,3; File (1000) 27,8 → 22,7 / 27,1 → 19,6; InputMessage (200) 26,7 → 24,1 / 11,5 → 8,9; SidebarChat (200) 8,5 → 6,6 / 4,6 → 2,8; ThemeCards (100) 32,3 → 26,8 / 11,0 → 5,7 |

client целиком (production-сборка, мок API, чат на 100 сообщений, 9 раундов; время главного потока, медиана, мс):

| Сценарий | кит 2.80.45 | волны 0–3 | волна 4 |
|---|---|---|---|
| Открыть страницу с чатом | 654 | 655 | 633 |
| Перейти в чат из списка | 173 | 175 | 151 |
| Ответ из 105 кусочков | 1348 | 1400 | 1347 |
| Набрать 200 символов | 959 | 970 | 958 |
| Меню чата, 10 раз | 532 | 539 | 525 |
| Выбор модели, 10 раз | 764 | 773 | 766 |

Сами компоненты быстрее на 10–65 %, но в client основное время занимает сам client: заметен только переход в чат (−13 %). Во время ответа скриптов меньше (650 → 605 мс), зато пересчёт стилей дороже (78 → 123 мс), так с первых волн: вероятно, потому, что на странице теперь сразу весь CSS кита. Вес кита в client, gzip: 242,6 КБ → 241,0 + 26,1 CSS → 231,9 + 42,1 CSS. `styles.css` — 498 КБ, 47,0 КБ gzip. Пока styled-components в пакете, он тяжелее, чем был; выигрыш в весе — волна 5.

Найдено и исправлено по пути:

- **Ширина колонки чата** — `dashboard.chat.containerWidth` client переопределяет темой, а SCSS подставлял константу: лента растянулась бы до 1260 px. Скриншоты кита этого не показывают (см. «Константы темы»).
- **ThemeButton** после волн 1–2 красил значки действий и подсказки в цвета темы страницы, а не показанной: обычный `ThemeProvider` переменных не задаёт. Теперь снова как до миграции.
- **BadgeProgress** пропустили прошлые волны.
- **`diff.mjs`** не освобождал память между кадрами: на 5000 кадрах — больше 20 ГБ.

## Инструменты

| Где | Что |
|---|---|
| `packages/ui/build/scss.ts` | `compileScss()`: Sass → CSS Modules (`postcss-modules`) → масштаб. Тот же конвейер для Storybook и Vitest — `createViteCssOptions()` |
| `packages/ui/build/rollup-scss.ts` | Rollup-плагин: весь CSS пакета — один `dist/styles.css`, модули в порядке `src/styles/css-modules.ts`; `index.js` пакета импортирует его первым. Модуль `*.scss` становится `styles.module.scss.js`, который импортирует этот `styles.css` и экспортирует имена классов: любой использованный компонент приносит весь CSS (одного `index.js` мало — webpack обходит реэкспортирующий модуль без побочных эффектов вместе с его импортами). Не `*.module.css`: webpack и Vite заново переименовали бы классы такого файла |
| `packages/ui/build/css-order.ts`, `src/styles/css-modules.ts` | Порядок CSS модулей (см. «Порядок CSS»). `yarn css:generate` записывает список, тест проверяет, что он актуален и что каждый модуль идёт после тех, чьи правила перекрывает |
| `scssBundle()` в `packages/ui/build/scss.ts` | Vite-плагин Storybook: так же, как сборка пакета, — классы в модулях, весь CSS одним файлом в том же порядке (`preview.ts` импортирует `css-modules.ts`) |
| `packages/ui/build/class-names.ts` | Имена классов: `bh-<папка компонента>` для `.root`, `bh-<папка>__<класс>` для остальных. Одинаковые во всех сборках |
| `packages/ui/src/styles/scale/postcss.ts` | Масштаб (см. ниже); `src/postcss-scale.ts` — тот же плагин для приложений |
| `packages/ui/build/postcss-assets.ts` | Картинки из `url('./assets/x.svg')` (путь от файла модуля) встраиваются в CSS data URI — та же строка, что давал импорт картинки в styled-шаблон. Картинка приходит с CSS компонента (кешируется вместе с ним) и не попадает в JS. Не передавать картинки через `style`: data URI оказался бы в HTML каждого элемента |
| `packages/ui/build/generate-scss.ts` | `yarn css:generate`: партиалы `src/styles/scss` из TS-темы и `*.module.d.scss.ts` с именами классов каждого модуля. `build/scss.test.ts` проверяет, что файлы актуальны |
| `src/styles/scss/_index.scss` | `@use '@/ui/styles/scss' as bh;` — цвета и токены, брейкпоинты, константы темы, типографика |
| `packages/ui/package.json` | `sideEffects`: `**/*.css`, `**/*.scss.js`; `exports`: `./styles.css` — для явного импорта в точке входа приложения |
| `rollup.config.ts`, `external` | `react/jsx-runtime`: собственная CommonJS-копия JSX-рантайма в `dist/_virtual` ломала серверные компоненты в `next dev` (находка пилота) |
| `tsconfig.json` | `allowArbitraryExtensions` (типы `*.module.d.scss.ts`), `allowImportingTsExtensions` (`packages/ui/build` импортирует с расширениями: `.storybook/main.ts` загружает его загрузчиком ES-модулей Node) |
| `packages/ui/vitest.config.ts` | `test.css.include` для `*.module.scss` и `classNameStrategy: 'scoped'`: тесты видят настоящие классы |

## SCSS пакета (`bh.*`)

```scss
@use '@/ui/styles/scss' as bh;

.root {
  color: bh.$tokens-interface-text; // var(--bothub-tokens-interface-text)
  padding: 2px 0; // px пишутся как есть, масштаб добавит сборка
  z-index: bh.$z-index-modal;

  @include bh.tablet { … } // (max-width: 1060px)
  @include bh.mobile { … } // (max-width: 550px)
}

.title {
  @include bh.typography('body-m-medium');
}
```

- **Цвета и токены** (`_theme.scss`): `bh.$colors-gray-scale-gray2`, `bh.$default-colors-base-white`, `bh.$tokens-badge-background` — это `var(--bothub-…)`, имена те же, что у `themeVar`. Опечатка — ошибка компиляции.
- **Константы темы** (`_breakpoints.scss`): брейкпоинты, высоты шапки, `z-index`. Во всех темах одинаковы, тест это проверяет.
- **Медиазапросы вместо `adaptive()`**: строки те же, что выдаёт `adaptive()`.
  - До ширины (как `merge: true`): `tablet`, `mobile`, `dashboard-tablet`, `dashboard-mini-tablet`, `dashboard-mobile`.
  - Непересекающиеся диапазоны (как `adaptive({ desktop, tablet, mobile })`): `desktop`, `tablet-only`, `dashboard-desktop`, `dashboard-tablet-only`, `dashboard-tablet-above-mini-tablet`, `dashboard-mini-tablet-only`.
  - `touch`.
- **Типографика** (`_typography.scss`): `bh.typography($variant)` — двойник `getTypographyStyles()`, оба строятся из `typography/variants.ts`.
- **Полоса прокрутки** (`_scrollbar.scss`): `bh.scrollbar` — двойник `ScrollbarStyle`.

## SCSS в приложениях

Приложение пишет свои стили теми же инструментами, рядом со `styled`-компонентами:

```scss
@use '@bothub-chat/ui/scss' as bh; // dist/scss, те же bh.*
```

- **Масштаб** — PostCSS-плагин `@bothub-chat/ui/postcss-scale`. По умолчанию берёт только `.scss` вне `node_modules`: `styles.css` кита уже с масштабом, а обычный CSS (сбросы, шрифты) и раньше его не получал. Другие файлы — опция `include`.
- **Короткая запись масштаба** — опция `variant: 'main' | 'dashboard'`: вариант `BothubStyleSheetManager`, внутри которого стоит каждая страница приложения. Выключатель `--bothub-ui-scale-on` тогда не нужен: `calc(var(--bothub-scale, 1) * 14px)` вместо `calc((1 + var(--bothub-ui-scale-on, 0) * (var(--bothub-scale, 1) - 1)) * 14px)`. В client это минус четверть CSS приложения (790 → 585 КБ без сжатия).
- **Vite**: `yarn add -D sass`, в конфиге `import bothubScale from '@bothub-chat/ui/postcss-scale'` и `css: { postcss: { plugins: [bothubScale()] } }`.
- **Next.js**: `yarn add -D sass autoprefixer`, `postcss.config.js` с `module.exports = { plugins: ['@bothub-chat/ui/postcss-scale', 'autoprefixer'] }`. Свой конфиг заменяет стандартный целиком, поэтому autoprefixer нужно назвать самим.
- **Порядок**: `import '@bothub-chat/ui/styles.css'` — первым в точке входа (Next.js — в корневом клиентском модуле), раньше SCSS приложения. Тогда класс приложения перекрывает класс кита при той же специфичности: `<Badge className={classes.badge} />`.
- **Части кита** в селекторах — по классу: `:global(.bh-badge__text)` вместо `${BadgeText}`.
- **`${Component}` своего приложения** в селекторах работает, только пока сам компонент остаётся `styled`: родителя и часть переводить вместе.
- **Значения из пропсов** — CSS-переменные через `style`, масштаб для них в JS: `calc(var(--bothub-scale, 1) * Npx)`.
- **Константы темы** (`bh.$z-index-…`, брейкпоинты) подставляются при сборке, вложенная тема их не меняет.

Проверено на упакованном ките: Vite 6, Next.js 15.5 с webpack и с Turbopack. `styled`-блок и такой же SCSS-блок совпали по цветам, отступам, высоте в `vh` и типографике при 1280, 900 и 400 px и масштабе 1 и 1,25. Turbopack отдаёт PostCSS файл `styles.module.scss` под именем `styles.module.scss.module.css`, плагин это учитывает.

## Тема

- **Корневой `ThemeProvider` всегда задаёт на `:root` переменные, которые читают SCSS-модули.** Все 160 цветов и токенов, с `cssVariables` и без него: SCSS приложений читает и те, которые самому киту не нужны. До волны 5 без `cssVariables` ставились только 111, которые читает кит. `theme/scss-variables.test.ts` проверяет, что каждая переменная, написанная в SCSS строкой, существует и что набор одинаков во всех темах.
- **Вложенный `ThemeProvider`** оборачивает детей в `<div data-bothub-theme style="display: contents; --bothub-…">` с переменными, которые отличаются от внешних. Обёртка есть всегда, чтобы смена темы не перемонтировала детей. Селекторы вида `parent > child` через неё не проходят, и `div` недопустим прямо внутри `<table>`, `<tbody>`, `<tr>`, `<ul>`, `<p>`, `<svg>`: вложенный провайдер ставить снаружи таких элементов. Portal рендерит вне обёртки, поэтому внутри вложенного провайдера оборачивает детей в свою с каждой переменной, которая отличается от корня (`NestedThemeScope`, `theme/nested.tsx`): модалки и подсказки берут цвета вложенной темы, как раньше из контекста. То же делает каждый `createPortal` библиотеки (Drawer, Datepicker, ColorPicker, шторка действий сообщения), `theme/nested.test.tsx` это проверяет.
- **Порталы самого приложения.** `createPortal` приложения рендерит вне обёртки, под переменными `:root`: компоненты кита в нём берут тему корневого провайдера. Поэтому тему приложения должен задавать корневой провайдер. В client снаружи стоял лишний `BothubUIProvider disableGlobalStyle` (это просто `ThemeProvider` с тёмной темой), а настоящая тема была вложенной: в светлой теме меню и шторки приложения показывали бы кит в тёмных цветах. Лишний провайдер нужно убрать.
- **Обычный `ThemeProvider` из styled-components** переменных не задаёт: SCSS-компоненты внутри него — в цветах ближайшего провайдера пакета. Кто показывает чужую тему, ставит её переменные сам: ThemeButton (`theme-schemes`) задаёт на превью 8 нужных переменных, портал подсказок их повторяет (вложенный `ThemeProvider` пакета замедлял ThemeSchemes втрое).
- **Константы темы** (высоты шапок, `zIndex`, брейкпоинты) подставляются при сборке: переопределить их темой приложения нельзя. Исключение — `dashboard.chat.containerWidth`: client сужает колонку чата обычным `ThemeProvider` вокруг неё, поэтому Messages и InputMessage передают ширину переменной `--bothub-chat-width` (`theme/chat-width.ts`).
- Стили styled-components без `cssVariables` по-прежнему получают литеральные цвета.

## Масштаб

Все приложения оборачиваются в `BothubStyleSheetManager`. Его stylis-плагин переписывает каждое `Npx` (кроме ±1px и `background`/`background-image`) в `calc(var(--bothub-scale, 1) * Npx)`, вариант `main` не даёт шрифтам опуститься ниже 12/16 px, а `Nvh` становится `calc(var(--bothub-vh, 1vh) * N)`. Статический CSS через stylis не проходит, поэтому то же делает PostCSS-плагин при сборке (`src/styles/scale/postcss.ts`, логика — `scaleValue()` в `src/styles/scale/static.ts`, те же регулярные выражения в том же порядке).

Пока рядом есть styled-компоненты, масштаб включается «выключателем»: статический CSS масштабируется ровно тогда, когда масштабируются styled-соседи.

```css
/* 14px */
calc((1 + var(--bothub-ui-scale-on, 0) * (var(--bothub-scale, 1) - 1)) * 14px)
/* font-size: 14px, ещё и с минимумом варианта main */
max(calc(…), var(--bothub-ui-font-size-min, 0px))
/* 100vh */
calc((1vh + var(--bothub-ui-scale-on, 0) * (var(--bothub-vh, 1vh) - 1vh)) * 100)
```

`BothubStyleSheetManager` ставит на `:root` `--bothub-ui-scale-on: 1`, а для `main` ещё `--bothub-ui-font-size-min` / `--bothub-ui-line-height-min` (записаны как `calc(12 * 1px)`, чтобы их не переписал собственный плагин менеджера). Переменные на `:root` общие для страницы, поэтому вариант один на страницу: второй менеджер с другим вариантом перекроет первый для статического CSS всей страницы (stylis-плагины работали по поддереву). В приложениях менеджер один. Для `vh` своей переменной нет: её значение `var(--bothub-vh)` испортил бы тот же плагин (он заменяет каждое `-vh`, имена переменных тоже).

`styles/scale/static.test.ts` для обоих плагинов, шести значений `--bothub-scale` и `--bothub-vh` (заданной и нет) вычисляет итоговые px и сравнивает с тем, что дают stylis-плагины. Без менеджера значения остаются как написаны.

Когда styled-components не останется, выключатель заменяется простым `calc(var(--bothub-scale, 1) * Npx)`.

**Значения из `style` плагин не видит.** Раньше `width: ${$size}px` в интерполяции масштабировался stylis-плагином. Если такое значение передаётся через `style` (CSS-переменную), его нужно масштабировать в JS (`calc(var(--bothub-scale, 1) * Npx)`, как уже делают Tooltip и SelectModal) — или оставить без масштаба, если раньше оно тоже шло через `style` (Skeleton).

## Как перевести компонент

1. Если в каталоге историй нет всех вариантов компонента, добавить матрицу в `src/stories/static-css` и снять эталонные скриншоты (см. «Визуальная регрессия»).
2. Перенести CSS из `styled.ts` в `styles.module.scss` рядом с компонентом, компонент — на обычные элементы с `className`. `yarn css:generate` — типы классов.
3. Сохранить публичный API: пропсы, `className`/`style`, `ref`, экспорты, `as` от `styled(X)` с `forwardedAs`.
4. Тесты, скриншоты, сравнение.

Приёмы:

- **Ветки по пропсам → классы-модификаторы.** `switch ($variant)` в шаблоне → `.info`, `.blue`, …; `$brick && css\`…\`` → `.brick`. Порядок классов в файле — это порядок правил: если две группы задают одно свойство, побеждает объявленная ниже (в шаблоне это решал `if` внутри одного правила).
- **Значения из пропсов → CSS-переменные через `style`.** Класс не зависит от значения, новых правил на значение нет (Skeleton).
- **keyframes** пишутся в модуле, их имена получают префикс модуля (`bh-skeleton__pulse`).
- **`& *`, вложенные селекторы** — как в шаблоне, специфичность та же.
- **Селектор `${Component}` в styled-шаблоне → `.${className}`.** У компонента без styled-components нет `styledComponentId`, подстановка компонента сломает CSS. Экспортировать класс (`typographyClassName`) и писать `& .${typographyClassName}` — специфичность та же (0,2,0).
- **Публичные styled-части**, которыми пользуются приложения (`BadgeText` в client: `${BadgeText} { … }`), остаются тонкими styled-обёртками без своих правил: добавляют класс из модуля, а `componentId` равен этому классу. Вызов без шаблонной строки, иначе babel-plugin-styled-components заменит id. Остальные — `@deprecated`.
- **Миксины для styled-шаблонов приложений** (`getTypographyStyles`, 23 вызова) остаются styled-миксинами в отдельном модуле, экспортируются из корня пакета, а не из `index` компонента: иначе компонент тянет styled-components и не работает в серверных компонентах.
- **Порядок CSS между компонентами.** Если модуль перекрывает правила другого переведённого компонента при той же специфичности (Badge — цвет Typography и радиус Skeleton), это объявляется голым импортом его модуля: `import '@/ui/components/typography/styles.module.scss'` (см. `badge/class-names.ts`). По этим импортам и по импортам компонентов (компонент перекрывает то, что рендерит) `yarn css:generate` строит порядок модулей в `src/styles/css-modules.ts`, и весь CSS пакета собирается одним файлом в этом порядке.
- **Ветки по `theme.mode`** уже стали токенами; новые цвета — токен в `theme/tokens.ts` и `yarn css:generate`.

## Порядок CSS

**Один файл.** Бандлеры не сохраняют порядок CSS, импортированного разными модулями, когда разбивают код на чанки. Rollup поднимает импорт общего чанка выше собственных модулей чанка: в сборке, где Image попал в общий чанк, его CSS загружался раньше CSS Skeleton, хотя `image/class-names.ts` импортирует модуль Skeleton первым. В Storybook (Vite) CSS-модули ещё и считаются модулями без побочных эффектов, и голые импорты для порядка просто выбрасывались: CSS Image оказывался после CSS Tooltip, который его перекрывает. Поэтому пакет отдаёт весь CSS одним `dist/styles.css` в порядке `css-modules.ts`, его импортирует модуль классов каждого компонента (и `index.js` пакета первым). CSS приходит сам с первым использованным компонентом. Цена — CSS всех компонентов сразу: сейчас 317 КБ без сжатия (длинные `calc()` выключателя масштаба), 29,6 КБ gzip, кешируется одним файлом.

**Перекрытия приложений.** Правило библиотеки и правило обёртки `styled(Component)` имеют одинаковую специфичность (0,1,0), побеждает то, что в документе позже. styled-components вставляет `<style data-styled>` в конец `<head>` во время работы, а `styles.css` приходит с первым чанком, которому он нужен:

| Где | CSS библиотеки | Перекрытие приложения |
|---|---|---|
| Next.js App Router: SSR и клиентская навигация | `<link>` перед `style[data-styled]` | побеждает |
| admin (Vite): кит в статических импортах точки входа, пререндера нет | `<link>` в HTML | побеждает |
| client (Vite): приложение грузится через `import('./init')`, а в HTML есть `<style data-styled>` пререндера | `<link>` добавится в конец `<head>`, после него; styled-components продолжает с места этого тега | **проигрывает** — сразу после `import('./init')` перенести `style[data-styled]` в конец `<head>`: Vite уже добавил `<link>`, а styled-components ещё не загружен |
| Vite: кит импортируется только из ленивых чанков | `<link>` добавится после `style[data-styled]` | **проигрывает** — импортировать `@bothub-chat/ui/styles.css` в точке входа |

Каскадные слои не подходят, пока у приложений есть сбросы без слоя (normalize, `a { color }`, `* {}`): они перебивали бы стили в слое.

## Браузеры приложений

client и admin собираются для Chrome 87, Edge 88, Firefox 78 и Safari 14 (`build.target`), а скриншоты и e2e идут в свежем Chromium и потерю правила там не покажут. Правило с неизвестным селектором браузер выбрасывает целиком, вместе с остальными селекторами списка. Поэтому в модулях нет `:where()` и `:is()` (Chrome 88), `:has()` (Chrome 105, Firefox 121) и списка внутри `:not()` (Firefox 84): вместо них — класс состояния из `class-names.ts` с той же специфичностью (`.input-clearable:hover .clear-button`). Проверяет `build/scss.test.ts`; исключения — фокус TextField и FileField, где `:where` и `:has` были и до перевода.

**Сбросы, которые грузятся после библиотеки.** Стили styled-components всегда шли последними, а `styles.css` может оказаться раньше CSS приложения: admin импортирует `normalize.css` после кита. Его правила для `[type='button']` той же силы, что класс: в Firefox пунктир `:-moz-focusring` перебивал обводку фокуса Tab и SwitcherSelect, а `-webkit-appearance: button` — `all: unset` у кнопок ScrollableTabs, Slider и ColorPicker. Такие правила написаны с элементом (`button.root:focus-visible`), порядок не важен (`e2e/app-reset.e2e.ts`). Чтобы перекрыть обводку фокуса Tab в `styled(Tab)`, нужен `&&:focus-visible`.

## Что меняется у потребителей

- CSS подключается сам: модуль классов каждого компонента и `index.js` пакета импортируют `styles.css` — весь CSS библиотеки, один файл, бандлер берёт его один раз.
- **SSR на Vite**: Node не загружает `.css`, нужен `ssr.noExternal: ['@bothub-chat/ui']` (в client уже есть из-за `katex.min.css`). **Vitest**: `server.deps.inline: [/@bothub-chat\/ui/]` (в nextjs-client и admin есть). **Jest**: `moduleNameMapper` для `\.css$`.
- Классы читаемые и стабильные (`bh-badge__text`): на них можно опираться в перекрытиях и e2e. Меняются только при переименовании класса в модуле.
- `react/jsx-runtime` теперь берётся из приложения.
- **Тесты в jsdom** правил кита не видят: `styles.css` туда не попадает. Тест, который проверяет вид компонента кита (`toHaveStyle`), должен сам добавить `@bothub-chat/ui/styles.css` в `<style>` в начале `<head>` или смотреть на классы. Размеры в правилах умножены на масштаб, сравнивать их строкой (`calc(100% + 4px)`) нельзя.

## Визуальная регрессия

```sh
npx playwright-core install chromium   # один раз
# эталон: develop + те же истории src/stories/static-css
yarn build:sb -o <before>
node scripts/visual/shoot.mjs <before> <shots-a>
node scripts/visual/shoot.mjs <before> <shots-b>   # второй эталон: шумные истории
# ветка
yarn build:sb -o <after>
node scripts/visual/shoot.mjs <after> <shots-after>
node scripts/visual/diff.mjs <shots-a> <shots-b> <noise>
node scripts/visual/diff.mjs <shots-a> <shots-after> <diff>
```

`shoot.mjs` снимает каждую историю в тёмной теме при 1280 px, а матрицу `Static CSS/*` — в обеих темах, при 1280/900/375 px, статичным кадром и с CSS-анимациями, остановленными на 500 мс. Истории идут через `StoryDecorator`, то есть внутри `BothubStyleSheetManager`: масштаб проверяется при каждой ширине, `Static CSS/Dashboard scale` — вариант `dashboard`. Состояния `:hover`, `:focus`, `:focus-visible`, `:focus-within`, `:active` скриншот сам не покажет: у элемента в истории с `data-vr-state="hover"` (несколько — через пробел) `shoot.mjs` включает эти псевдоклассы через DevTools Protocol (`CSS.forcePseudoState`, как панель `:hov`), с `data-vr-target="<селектор>"` — у подходящих потомков, если пропсы до нужного элемента не доходят. Полос прокрутки на обычных кадрах нет: headless Chromium их скрывает, а снимок всей страницы за пределами окна их не рисует. Для компонентов с прокруткой — отдельный прогон с `--scrollbars`: полосы видны, окно растягивается до высоты страницы (меняет раскладку, завязанную на `vh`, поэтому только в паре с таким же прогоном эталона). `diff.mjs` сравнивает с `threshold: 0`. Отличие, которое есть и между двумя эталонами, — шум (анимации на JS). Отличие, которого между эталонами нет, — переснять с `--only=<id> --settle=3000` несколько раз.

Скорость: `node scripts/visual/bench.mjs develop=<before> scss=<after> --rounds=5` открывает историю `Static CSS/Bench` в обеих сборках по очереди (1000 элементов каждого переведённого компонента, маунт и перерисовка с новыми пропсами вместе с пересчётом стилей и раскладкой) и печатает медианы. История есть в `src/stories/static-css/bench.stories.tsx`, в эталон её нужно скопировать так же, как матрицу; `shoot.mjs` её пропускает. Разброс между запусками на одной машине — до 10–20 %, сравнивать только сборки из одного запуска.

## План

| Волна | Компоненты | Оценка |
|---|---|---|
| 0. Инфраструктура | конвейер, тема, масштаб, генерация, Divider, Skeleton, Typography, Badge, скрипты | сделано |
| 1. Листья | Icon, Avatar, Image, Loader, Progress, DateBadge, Chip, Container, Section, Block, Main, Background, Form, Link, Breadcrumbs, Stepper, ActionMessage, Logo* (FieldLabel, FileSize, FileIcon своего styled-кода не имеют) | сделано: 4 агента параллельно в своих worktree, по ветке на группу |
| 2. Интерактивные примитивы | Button (без `cachedStyles`), Tooltip, Scrollbar, Tab*, Checkbox, Radio, Switch, Pagination, Accordion, SwitcherSelect, Portal, Backdrop, Modal, Drawer, поля | сделано: 5 агентов параллельно; один `styles.css` |
| 2б. SelectField | SelectField, LangSwitcher, BadgeSelectDropdown | сделано |
| 3. Составные блоки | Header, Footer, Banner, Referral, Tariff, Preset, Bookmark, Notification, Table, Datepicker, ColorPicker, Slider, RangeSettings, Menu, MenuDropdown, ImageFullScreen, DeveloperKey, UploadedFile, Description, Prompt | сделано вместе с 2б: 5 агентов параллельно |
| 4. Тяжёлые | Message, InputMessage, Sidebar, ThemeCards, ThemeSchemes, ThemeSwitcher, ThemePreview, BadgeProgress | сделано: 5 агентов параллельно |
| 5а. Подготовка | инструменты для приложений (`@bothub-chat/ui/scss`, `@bothub-chat/ui/postcss-scale`), все переменные темы на `:root`, кит сам не рендерит свои styled-части (`tests/styled-parts.test.ts`) | сделано |
| Приложения | стили client, затем admin и nextjs-client | следующий шаг |
| 5б. Завершение (мажор) | глобальные стили и масштаб (`BothubGlobalStyle`, `BothubScaleGlobalStyle`), провайдеры темы и масштаба без styled-components; убрать styled-components из `peerDependencies`, `@deprecated`-части, `adaptive`, `themeVar`/`cssVariables`, выключатель масштаба | после приложений: они используют `styled(Часть)` и тему из провайдера кита |

Оценки пилота; перенос CSS почти без правок, вероятно, их сокращает.

## Открытые вопросы

1. ~~Перекрытия в ленивых чанках Vite~~: решено одним `styles.css` с точкой входа пакета (см. «Порядок CSS»). Приложению, которое импортирует кит только из ленивых чанков, — `import '@bothub-chat/ui/styles.css'` в точке входа.
2. ~~Публичный экспорт для приложений~~: `@bothub-chat/ui/scss` и `@bothub-chat/ui/postcss-scale` (см. «SCSS в приложениях»).
3. Когда удалить `BadgeStyled` и `BadgeSkeleton`.
4. ~~Когда переведено большинство компонентов, `staticStyleThemePaths` разрастётся до всех переменных~~: провайдер всегда задаёт полный набор.
