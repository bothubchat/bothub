// @vitest-environment node
import { readdirSync } from 'fs';
import path from 'path';
import postcss from 'postcss';
import { renderToString } from 'react-dom/server';
import {
  css,
  RuleSet,
  ServerStyleSheet,
  styled,
  ThemeProvider,
} from 'styled-components';
import { describe, expect, test } from 'vitest';
import { adaptive } from '@/ui/adaptive';
import {
  standardDark,
  THEMES,
  themeVar,
  withThemeCssVariablesFlag,
} from '@/ui/theme';
import { scaleValue } from '@/ui/styles/scale/static';
import { colorToRgba } from '@/ui/utils/colors/colorToRgba';
// The build pipeline of the package, the one Storybook and Vitest run too.
// eslint-disable-next-line import/no-relative-packages
import { compileScss } from '../../../build/scss';
import { inCollapsedSidebar } from './collapsed';
import { getSidebarWidth } from './resize-animation';

const srcPath = path.resolve(__dirname, '../..');

const compileModule = (folder: string) =>
  compileScss(path.join(__dirname, folder, 'styles.module.scss'), srcPath);

/** Every folder of the sidebar with an SCSS module, '' for its own. */
const listModuleFolders = (folder = ''): string[] =>
  readdirSync(path.join(__dirname, folder), { withFileTypes: true }).flatMap(
    (entry) => {
      if (entry.isDirectory()) {
        return listModuleFolders(path.join(folder, entry.name));
      }
      return entry.name === 'styles.module.scss' ? [folder] : [];
    },
  );

// A theme whose colors are the CSS variables the SCSS modules read.
const theme = withThemeCssVariablesFlag(standardDark);
const color = (themePath: string) => themeVar(theme, themePath);

/**
 * Property → value by media query and selector (`(max-width: 550px) &:hover`,
 * the element as `&`), the later declaration winning. Within a selector every
 * former part was one rule and is now a class per state: the merged
 * declarations are what an element with these classes gets.
 */
type Cascade = Record<string, Record<string, string>>;

// `a:b` and `a: b`, `x,y` and `x, y`, `a >b` and `a > b`: stylis minifies.
// Sass writes `1/1` as `1 / 1` and strings in double quotes.
const normalize = (value: string): string =>
  value
    .replace(/"/g, "'")
    .replace(/ \/ /g, '/')
    .replace(/\s+/g, ' ')
    .replace(/\s*([:,>])\s*/g, (_match, sign: string) =>
      sign === '>' ? ' > ' : `${sign} `,
    )
    .replace(/\( /g, '(')
    .replace(/ \)/g, ')')
    .replace(/::? /g, (match) => match.trimEnd())
    .trim();

const readCascade = (cssText: string, classNames: string[]): Cascade => {
  const cascade: Cascade = {};
  postcss.parse(cssText).walkRules((rule) => {
    const parent = rule.parent as postcss.AtRule | postcss.Root;
    const media =
      parent.type === 'atrule' ? `${normalize(parent.params)} ` : '';
    rule.selectors.forEach((selector) => {
      const own = classNames.find((className) =>
        new RegExp(`(^|\\s)\\.${className}(?![\\w-])`).test(selector),
      );
      if (!own) {
        return;
      }
      const key = media + normalize(selector.replace(`.${own}`, '&'));
      rule.walkDecls(({ prop, value, important }) => {
        cascade[key] = {
          ...cascade[key],
          [prop]: normalize(value) + (important ? ' !important' : ''),
        };
      });
    });
  });
  return cascade;
};

/** The cascade of the former CSS of a part, scaled like the package build. */
const renderFormer = (styles: RuleSet<object>): Cascade => {
  const Probe = styled.div.withConfig({ componentId: 'probe' })`
    ${styles}
  `;
  const sheet = new ServerStyleSheet();
  try {
    const html = renderToString(
      sheet.collectStyles(
        <ThemeProvider theme={theme}>
          <Probe />
        </ThemeProvider>,
      ),
    );
    const className = /class="probe ([^"]+)"/.exec(html)![1];
    const root = postcss.parse(
      sheet.getStyleTags().replace(/<style[^>]*>|<\/style>/g, ''),
    );
    root.walkDecls((declaration) => {
      declaration.value = scaleValue(declaration.prop, declaration.value);
    });
    return readCascade(root.toString(), [className]);
  } finally {
    sheet.seal();
  }
};

const alpha40 = 'var(--bothub-tokens-accent-primary-light-alpha40)';
const alpha50 = 'var(--bothub-tokens-accent-primary-light-alpha50)';

const sidebar = (width: number, transform: string) => css`
  display: flex;
  max-height: 100vh;
  flex-direction: column;
  height: 100%;
  width: ${width}px;
  border-radius: 18px;
  overflow: hidden;
  @media (max-width: ${theme.dashboard.tablet.maxWidth}) {
    width: 460px;
    transform: translateX(${transform});
    transition: transform 0.3s ease-in-out;
  }
  @media (max-width: ${theme.dashboard.mobile.maxWidth}) {
    width: 100%;
    border-radius: 0;
  }
`;

const head = (isOpen: boolean) => css`
  position: relative;
  display: grid;
  ${isOpen && 'grid-template-columns: 1fr auto auto;'}
  justify-content: center;
  align-items: center;
  gap: 14px;
  margin-bottom: 20px;
  @media (max-width: ${theme.dashboard.tablet.maxWidth}) {
    display: none;
  }
`;

const toolbar = (isOpen: boolean) => css`
  display: flex;
  height: fit-content;
  ${!isOpen && 'margin-top: 20px;'}
  flex-direction: ${isOpen ? 'row' : 'column-reverse'};
  gap: 20px;
  justify-content: space-between;
  align-items: center;
`;

const chat = (active: boolean) => css`
  position: relative;
  cursor: pointer;
  display: flex;
  border-radius: 8px;
  flex-direction: column;
  padding: 8px;
  min-height: 38px;
  &::before {
    content: '';
    position: absolute;
    border-radius: 8px;
    top: 0;
    left: 0px;
    width: 100%;
    height: 100%;
    transition: all 0.15s ease-in-out;
  }
  &:hover {
    background: ${alpha50};
    &::before {
      border-left: 3px solid ${color('colors.accent.primary')};
    }
  }
  ${active && `background: ${alpha50};`}
  ${inCollapsedSidebar} & {
    align-items: center;
    justify-content: center;
    flex-grow: 1;
    max-height: 42px;
    min-height: 0;
    aspect-ratio: 1/1;
    padding: 0;
    border: 1px solid ${color('colors.grayScale.gray3')};
    &:hover {
      background: ${active ? alpha50 : 'none'};
      &::before {
        border-left: none;
      }
    }
  }
`;

const chatName = (skeleton: boolean) => css`
  ${skeleton ? 'display: flex; align-items: center;' : 'display: block;'}
  width: 100%;
  white-space: nowrap;
  overflow: hidden;
  z-index: 1;
  text-overflow: ellipsis;
  ${inCollapsedSidebar} & {
    position: absolute;
    width: 1px;
    height: 1px;
    clip-path: inset(50%);
  }
`;

const groupHead = (active: boolean) => css`
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 8px;
  height: fit-content;
  position: relative;
  transition: all 0.15s ease-in-out;
  border-radius: 8px;
  &::before {
    content: '';
    position: absolute;
    border-radius: 8px;
    top: 0;
    left: 0px;
    width: 100%;
    height: 100%;
    transition: all 0.15s ease-in-out;
  }
  &:hover {
    background: ${alpha50};
  }
  &::before {
    ${active && `border-left: 3px solid ${color('colors.accent.primary')};`}
  }
`;

const menuList = (isOpen: boolean) => css`
  transform-origin: top center;
  display: flex;
  flex-direction: column;
  margin: 0;
  z-index: 1;
  ${isOpen
    ? `
    gap: 20px;
    position: absolute;
    background: ${color('colors.grayScale.gray7')};
    border: 1px solid ${color('colors.grayScale.gray3')};
    padding: 20px;
    border-radius: 8px;
    width: 100%;
  `
    : `
    gap: 10px;
    margin: 0;
    padding: 0;
    width: fit-content;
  `}
  margin-top: 20px;
  left: 0;
  list-style-type: none;
`;

const menuItemText = (isOpen: boolean, active: boolean) => css`
  ${!isOpen && 'display: none;'}
  opacity: ${active ? 1 : 0.75};
  @media (max-width: ${theme.dashboard.tablet.maxWidth}) {
    display: block;
  }
`;

const menuTooltip = (isOpen: boolean, isHovered: boolean) => css`
  transition:
    all 0.2s ease-in-out,
    left 150ms ease-in-out;
  position: fixed;
  display: flex;
  align-items: center;
  z-index: 100;
  ${!isOpen
    ? 'opacity: 0; pointer-events: none; visibility: hidden; left: 64px;'
    : 'opacity: 0.8; left: 90px;'}
  @media (max-width: ${theme.dashboard.tablet.maxWidth}) {
    display: none;
  }
  ${isHovered && 'left: 74px; opacity: 1;'}
`;

const buttons = (open: boolean) => css`
  display: flex;
  flex-direction: row;
  transition: all 0.3s;
  width: 100%;
  gap: 12px;
  ${!open &&
  adaptive({
    variant: 'dashboard',
    merge: true,
    desktop: css`
      flex-direction: column;
    `,
    tablet: css`
      flex-direction: row;
    `,
  })}
`;

const avatar = (tariff: string) => css`
  position: relative;
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    border-radius: inherit;
    -webkit-mask:
      linear-gradient(#fff 0 0) padding-box,
      linear-gradient(#fff 0 0) border-box;
    -webkit-mask-composite: destination-out;
    mask-composite: exclude;
    ${tariff}
  }
`;

// The former styled parts with a state, a media query or a rule for the
// collapsed sidebar: [the folder, the classes, their CSS as it was written].
const formerParts: Record<string, [string, string[], RuleSet<object>]> = {
  'SidebarStyled open': [
    '',
    ['root', 'open'],
    sidebar(getSidebarWidth(true, false), 'calc(-100% - 16px)'),
  ],
  'SidebarStyled collapsed': [
    '',
    ['root', 'collapsed'],
    sidebar(getSidebarWidth(false, false), 'calc(-100% - 16px)'),
  ],
  'SidebarStyled hidden, open on a tablet': [
    '',
    ['root', 'hidden', 'open-on-tablet'],
    sidebar(getSidebarWidth(true, true), '0'),
  ],
  'SidebarHead open': ['', ['head', 'head-open'], head(true)],
  'SidebarHead collapsed': ['', ['head'], head(false)],
  'SidebarToolbar open': ['', ['toolbar'], toolbar(true)],
  'SidebarToolbar collapsed': [
    '',
    ['toolbar', 'toolbar-collapsed'],
    toolbar(false),
  ],
  SidebarToggleBox: [
    '',
    ['toggle-box'],
    css`
      @media (max-width: ${theme.dashboard.tablet.maxWidth}) {
        display: none;
      }
    `,
  ],
  'SidebarDivider collapsed': [
    '',
    ['divider', 'divider-collapsed'],
    css`
      margin: 0 auto;
      margin-top: 16px;
      width: calc(100% - 32px);
      background: ${color('colors.grayScale.gray2')};
    `,
  ],
  'SidebarBodyScrollbarWrapper collapsed': [
    '',
    ['body-scrollbar', 'body-scrollbar-collapsed'],
    css`
      position: relative;
      height: 100%;
      overflow-y: auto;
      overflow-x: hidden;
      scrollbar-width: none;
      padding-right: 6px;
    `,
  ],
  SidebarChatBox: ['chat', ['root'], chat(false)],
  'SidebarChatBox active': ['chat', ['root', 'active'], chat(true)],
  SidebarChatName: ['chat', ['name'], chatName(false)],
  'SidebarChatName skeleton': [
    'chat',
    ['name', 'name-skeleton'],
    chatName(true),
  ],
  SidebarChatPromtLine: [
    'chat',
    ['progress'],
    css`
      position: relative;
      height: 3px;
      width: 100%;
      margin-top: 8px;
      background: ${color('colors.grayScale.gray3')};
      &::before {
        content: '';
        position: absolute;
        border-radius: 8px;
        top: 0;
        height: 3px;
        left: 0px;
        width: var(--sidebar-chat-progress, 0%);
        height: 100%;
        transition: all 0.15s ease-in-out;
        background: ${color('colors.premiumGradient')};
      }
      ${inCollapsedSidebar} & {
        display: none;
      }
    `,
  ],
  SidebarChatIconSkeleton: [
    'chat',
    ['skeleton-icon'],
    css`
      aspect-ratio: 1/1;
      display: flex;
      width: 20px;
      height: 20px;
      @media (max-width: ${theme.mobile.maxWidth}) {
        width: 18px;
        height: 18px;
      }
    `,
  ],
  SidebarGroupStyled: [
    'group',
    ['root', 'over'],
    css`
      display: flex;
      flex-direction: column;
      position: relative;
      gap: 8px;
      user-select: none;
      background: ${alpha40};
      border-radius: 8px;
    `,
  ],
  SidebarGroupBox: ['group', ['head'], groupHead(false)],
  'SidebarGroupBox active': ['group', ['head', 'head-active'], groupHead(true)],
  'SidebarGroupsList by itself': [
    'group',
    ['groups-list', 'groups-list-auto'],
    css`
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding-right: 8px;
      ${inCollapsedSidebar} & {
        padding-right: 0;
      }
    `,
  ],
  'SidebarListChatsStyled over': [
    'list',
    ['root', 'over'],
    css`
      display: flex;
      width: 100%;
      min-height: 100px;
      flex-direction: column;
      gap: 4px;
      ${inCollapsedSidebar} & {
        gap: 8px;
      }
      background: ${alpha40};
      border-radius: 8px;
    `,
  ],
  'SidebarMenuList open': ['menu', ['list', 'list-open'], menuList(true)],
  'SidebarMenuList collapsed': [
    'menu',
    ['list', 'list-collapsed'],
    menuList(false),
  ],
  SidebarMenuItemText: ['menu', ['item-text'], menuItemText(true, false)],
  'SidebarMenuItemText collapsed, active': [
    'menu',
    ['item-text', 'item-text-active', 'item-text-collapsed'],
    menuItemText(false, true),
  ],
  'SidebarMenuItemTooltipStyled hidden': [
    'menu',
    ['tooltip', 'tooltip-hidden'],
    menuTooltip(false, false),
  ],
  'SidebarMenuItemTooltipStyled hidden, hovered': [
    'menu',
    ['tooltip', 'tooltip-hidden', 'tooltip-hovered'],
    menuTooltip(false, true),
  ],
  'SidebarMenuItemTooltipStyled visible, hovered': [
    'menu',
    ['tooltip', 'tooltip-visible', 'tooltip-hovered'],
    menuTooltip(true, true),
  ],
  'SidebarButtonsStyled open': ['buttons', ['root'], buttons(true)],
  'SidebarButtonsStyled collapsed': [
    'buttons',
    ['root', 'collapsed'],
    buttons(false),
  ],
  SidebarToggleButtonStyled: [
    'toggle-button',
    ['root'],
    css`
      &:hover {
        svg path {
          stroke: ${color('tokens.accentContrast')} !important;
        }
      }
      ${adaptive({
        mobile: css`
          display: none;
        `,
      })}
    `,
  ],
  'SidebarUserInfoAvatarStyled without a tariff': [
    'user-info/avatar',
    ['root'],
    avatar(''),
  ],
  'SidebarUserInfoAvatarStyled FREE': [
    'user-info/avatar',
    ['root', 'free'],
    avatar(`border: 2px solid ${color('colors.grayScale.gray2')};`),
  ],
  'SidebarUserInfoAvatarStyled BASIC': [
    'user-info/avatar',
    ['root', 'basic'],
    avatar(`border: 2px solid ${color('colors.accent.primary')};`),
  ],
  'SidebarUserInfoAvatarStyled PREMIUM': [
    'user-info/avatar',
    ['root', 'premium'],
    avatar(`
      border: 2px solid transparent;
      background: ${color('colors.premiumGradient')} border-box;
    `),
  ],
};

describe('sidebar styles', () => {
  test.each(Object.entries(formerParts))(
    '%s: the rules and the media queries of the styled part',
    async (_name, [folder, classNames, styles]) => {
      const { css: compiled, classes } = await compileModule(folder);
      classNames.forEach((className) =>
        expect(classes[className], className).toBeDefined(),
      );

      expect(
        readCascade(
          compiled,
          classNames.map((className) => classes[className]),
        ),
      ).toEqual(renderFormer(styles));
    },
  );

  test('a selector of several classes has the specificity it had', async () => {
    const shapes = new Set<string>();
    const folders = listModuleFolders();
    const compiled = await Promise.all(folders.map(compileModule));
    compiled.forEach(({ css: cssText }) =>
      postcss.parse(cssText).walkRules((rule) => {
        rule.selectors.forEach((selector) =>
          shapes.add(selector.replace(/\.bh-sidebar[\w-]*/g, '&')),
        );
      }),
    );

    expect(folders).toHaveLength(12);
    expect([...shapes].sort()).toEqual(
      [
        '&',
        '&::before',
        '&:active',
        '&:empty',
        '&:hover',
        '&:hover::before',
        '& svg path',
        '&:hover svg path',
        // The rows in the collapsed sidebar.
        `${inCollapsedSidebar} &`,
        `${inCollapsedSidebar} &:hover`,
        `${inCollapsedSidebar} &:hover::before`,
        // The toggler of the lang dropdown and its parts.
        '& > &',
        '& > & > path',
        '&:hover > &',
        '&:hover > & > path',
      ].sort(),
    );
  });

  test('the background of a tariff comes before `background-clip`', async () => {
    const { css: compiled, classes } = await compileModule('user-info');
    const order: string[] = [];
    postcss.parse(compiled).walkRules((rule) => {
      order.push(rule.selector);
    });
    const position = (className: string) =>
      order.indexOf(`.${classes[className]}`);

    ['premium', 'free', 'basic'].forEach((tariff) =>
      expect(
        position(`update-tariff-badge-text-${tariff}`),
        tariff,
      ).toBeLessThan(position('update-tariff-badge-text')),
    );
  });

  test('the tokens have the colors the styled parts read, in every theme', () => {
    Object.values(THEMES).forEach((scheme) =>
      Object.values(scheme).forEach(({ mode, colors, tokens }) => {
        const { accent, grayScale } = colors;
        const isLight = mode === 'light';

        expect(tokens).toMatchObject({
          accentPrimaryLightAlpha40: colorToRgba(accent.primaryLight, 0.4),
          accentPrimaryLightAlpha50: colorToRgba(accent.primaryLight, 0.5),
          // The actions of a chat.
          gray4Alpha75: colorToRgba(grayScale.gray4, 0.75),
          // The list of the languages.
          borderSecondary: isLight ? grayScale.gray3 : grayScale.gray2,
          surfaceSecondary: isLight ? grayScale.gray4 : grayScale.gray3,
          // The tooltips of the menu.
          divider: isLight ? grayScale.gray2 : grayScale.gray3,
          surfaceTariff: isLight ? grayScale.gray2 : grayScale.gray1,
        });
      }),
    );
  });
});
