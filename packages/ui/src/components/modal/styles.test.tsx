// @vitest-environment node
import path from 'path';
import postcss from 'postcss';
import React from 'react';
import { renderToString } from 'react-dom/server';
import {
  css,
  ServerStyleSheet,
  styled,
  ThemeProvider,
} from 'styled-components';
import { describe, expect, test } from 'vitest';
import { adaptive } from '@/ui/adaptive';
import { standardDark, themeVar, withThemeCssVariablesFlag } from '@/ui/theme';
import { scaleValue } from '@/ui/styles/scale/static';
// The build pipeline of the package, the one Storybook and Vitest run too.
// eslint-disable-next-line import/no-relative-packages
import { compileScss } from '../../../build/scss';

// The SCSS modules of the overlays (Portal, Backdrop, Modal, ModalWindow,
// Drawer) against the styled-components templates they replace, copied
// below as they were written: for every combination of props, the
// declarations an element gets, per selector and media query, are the same.

const srcPath = path.resolve(__dirname, '../..');

type Declarations = Record<string, string>;

/** Declarations per `<media> <selector>`, the element's class as `&`. */
type Cascade = Record<string, Declarations>;

const normalizeMedia = (media: string): string =>
  media.replace(/\s*:\s*/g, ': ').replace(/\s+/g, ' ');

const normalizeValue = (value: string): string =>
  value
    .replace(/\s*,\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();

const escapeRegExp = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * The declarations of the rules for `classNames` in `cssText`: in document
 * order, so that a later rule wins like in the cascade at equal
 * specificity. Each class becomes `&` in the selector.
 */
const readCascade = (
  cssText: string,
  classNames: string[],
  scale: boolean,
): Cascade => {
  const patterns = classNames.map(
    (className) => new RegExp(`\\.${escapeRegExp(className)}(?![\\w-])`, 'g'),
  );
  const cascade: Cascade = {};
  postcss.parse(cssText).walkRules((rule) => {
    rule.selectors.forEach((rawSelector) => {
      if (!patterns.some((pattern) => rawSelector.match(pattern))) {
        return;
      }
      const selector = patterns
        .reduce((result, pattern) => result.replace(pattern, '&'), rawSelector)
        .replace(/\s*([>+~])\s*/g, ' $1 ')
        .replace(/(&)+/g, '&')
        .replace(/\s+/g, ' ')
        .trim();
      const parent = rule.parent as postcss.AtRule | postcss.Root;
      const media =
        parent.type === 'atrule' ? normalizeMedia(parent.params) : '';
      const key = `${media} ${selector}`.trim();
      rule.each((node) => {
        if (node.type === 'decl') {
          cascade[key] = {
            ...cascade[key],
            [node.prop]: normalizeValue(
              scale ? scaleValue(node.prop, node.value) : node.value,
            ),
          };
        }
      });
    });
  });
  return cascade;
};

// A theme whose colors are the CSS variables the SCSS modules read.
const theme = withThemeCssVariablesFlag(standardDark);

/** The CSS a former styled component rendered, scaled like the build. */
const renderFormer = <P extends object>(
  Component: React.ComponentType<P>,
  props: P,
): Cascade => {
  const sheet = new ServerStyleSheet();
  try {
    const html = renderToString(
      sheet.collectStyles(
        <ThemeProvider theme={theme}>
          <Component {...props} />
        </ThemeProvider>,
      ),
    );
    const classNames = /class="probe ([^"]+)"/.exec(html)?.[1].split(' ');
    const cssText = sheet.getStyleTags().replace(/<style[^>]*>|<\/style>/g, '');
    expect(classNames).toBeDefined();

    return readCascade(cssText, classNames!, true);
  } finally {
    sheet.seal();
  }
};

const compiled = async (
  module: string,
): Promise<{ css: string; classes: Record<string, string> }> =>
  compileScss(path.join(srcPath, module), srcPath);

/** The CSS of the SCSS module for an element with `classNames`. */
const readModule = (
  { css: cssText, classes }: { css: string; classes: Record<string, string> },
  classNames: string[],
  globalClassNames: string[] = [],
): Cascade => {
  const cascade = readCascade(
    cssText,
    classNames.map((name) => classes[name]),
    false,
  );
  // `._opened` of Drawer: a global class, part of the selector as before.
  expect(globalClassNames.every((name) => !(name in classes))).toBe(true);

  return cascade;
};

// The former templates, as they were written (styled(animated.div) and
// styled(Typography) as divs: only the CSS is compared).

const FormerPortalElement = styled.div.withConfig({ componentId: 'probe' })`
  top: 0;
  left: 0;
  position: absolute;
  top: 0;
  left: 0;
`;

const FormerBackdrop = styled.div.withConfig({ componentId: 'probe' })`
  display: flex;
  justify-content: center;
  align-items: center;
  position: fixed;
  top: 0px;
  bottom: 0px;
  left: 0px;
  right: 0px;
  background: rgba(0, 0, 0, 0.55);
  /* Constant: only the opacity is animated */
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
  z-index: ${({ theme }) => theme.zIndex.backdrop};
  cursor: pointer;
  overflow: auto;
  /* A full screen blur is too heavy for phones and tablets */
  ${adaptive({
    touch: css`
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
    `,
  })}
`;

interface FormerModalProps {
  $scrollbarEnabled: boolean;
  $align: 'center' | 'flex-start';
  $closing?: boolean;
}

const FormerModal = styled.div.withConfig({
  componentId: 'probe',
})<FormerModalProps>`
  display: flex;
  justify-content: center;
  align-items: ${({ $scrollbarEnabled, $align }) =>
    $scrollbarEnabled ? $align : 'center'};
  position: fixed;
  inset: 0;
  z-index: ${({ theme }) => theme.zIndex.modal};

  ${({ $scrollbarEnabled }) =>
    $scrollbarEnabled &&
    css`
      padding-top: 16px;
      padding-bottom: 16px;
    `}

  ${({ $closing }) =>
    $closing &&
    css`
      pointer-events: none;
    `}
`;

const formerModalWindow = {
  root: styled.div.withConfig({ componentId: 'probe' })`
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: flex-start;
    width: 100%;
    max-width: 494px;
    overflow: hidden;
    background: ${({ theme }) => themeVar(theme, 'colors.grayScale.gray3')};
    border: 1px solid
      ${({ theme }) => themeVar(theme, 'colors.grayScale.gray2')};
    border-radius: 17px;
    position: relative;
    z-index: ${({ theme }) => theme.zIndex.modal};
    &:focus {
      outline: none;
    }
    @media (max-width: ${({ theme }) => theme.mobile.maxWidth}) {
      margin: 0px 10px;
    }
  `,
  body: styled.div.withConfig({ componentId: 'probe' })`
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: flex-start;
    padding: 20px;
    padding-right: 10px;
    width: 100%;
    box-sizing: border-box;

    @media (max-width: ${({ theme }) => theme.tablet.maxWidth}) {
      padding: 18px;
      padding-right: 9px;
    }

    @media (max-width: ${({ theme }) => theme.mobile.maxWidth}) {
      padding: 14px 18px;
      padding-right: 9px;
    }
  `,
  title: styled.div.withConfig({ componentId: 'probe' })`
    font-weight: 700;
    font-size: 22px;
    line-height: 29px;
    margin-bottom: 20px;

    @media (max-width: ${({ theme }) => theme.tablet.maxWidth}) {
      font-size: 20px;
      line-height: 26px;
      margin-bottom: 18px;
    }

    @media (max-width: ${({ theme }) => theme.mobile.maxWidth}) {
      font-size: 18px;
      line-height: 24px;
      margin-bottom: 14px;
    }
  `,
  'close-button': styled.div.withConfig({ componentId: 'probe' })`
    display: inline-flex;
    position: absolute;
    top: 22.5px;
    right: 20px;
    z-index: 1;
    padding: 0px;
    background: none;
    border: none;
    cursor: pointer;

    path {
      fill: ${({ theme }) => themeVar(theme, 'colors.grayScale.gray1')};
    }

    &:hover path {
      fill: ${({ theme }) => themeVar(theme, 'tokens.accentContrast')};
    }

    @media (max-width: ${({ theme }) => theme.mobile.maxWidth}) {
      > svg {
        width: 18px;
        height: 18px;
      }
    }
  `,
  'body-content': styled.div.withConfig({ componentId: 'probe' })`
    display: flex;
    width: 100%;
    height: 100%;
  `,
  // The former ModalWindowBodyScrollbarWrapper, a styled(Scrollbar).
  'body-scrollbar': styled.div.withConfig({ componentId: 'probe' })`
    display: flex;
    width: 100%;
    height: 100%;
    max-height: 80vh;
  `,
  content: styled.div.withConfig({ componentId: 'probe' })`
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: flex-start;
    width: 100%;
    padding-right: 10px;

    @media (max-width: ${({ theme }) => theme.tablet.maxWidth}) {
      padding-right: 9px;
    }
  `,
};

const formerDrawer = {
  overlay: styled.div.withConfig({ componentId: 'probe' })`
    position: fixed;
    pointer-events: auto;
    width: 100%;
    height: 100%;
    inset: 0;
    background-color: rgba(0, 0, 0, 0.65);
    transition: opacity 0.2s linear;
    z-index: ${({ theme }) => theme.zIndex.modal - 1};
    opacity: 0;
    &:not(._opened) {
      pointer-events: none;
    }
    &._opened {
      opacity: 1;
    }
  `,
  root: styled.div.withConfig({ componentId: 'probe' })`
    padding: 56px 20px 20px 20px;
    z-index: ${({ theme }) => theme.zIndex.modal - 1};
    background-color: ${(props) =>
      themeVar(props.theme, 'colors.grayScale.gray4')};
    height: 100%;
    position: fixed;
    top: 0;
    width: 470px;
    right: -470px;
    transition: transform 0.2s linear;
    &._opened {
      transform: translateX(-100%);
    }
    @media (max-width: ${({ theme }) => theme.mobile.maxWidth}) {
      width: 100%;
      right: -100%;
    }
  `,
  header: styled.div.withConfig({ componentId: 'probe' })`
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 2rem;
  `,
  'close-button': styled.div.withConfig({ componentId: 'probe' })`
    margin-left: auto;
    outline: none;
    background: none;
    border: none;
    cursor: pointer;
    &:hover {
      path {
        fill: ${({ theme }) => themeVar(theme, 'colors.base.white')};
      }
    }
  `,
  content: styled.div.withConfig({ componentId: 'probe' })`
    overflow-y: scroll;
    overflow-x: hidden;
    max-height: calc(100% - 2rem);
    padding-bottom: 2.4rem;
    -ms-overflow-style: none;
    scrollbar-width: none;
    &::-webkit-scrollbar {
      display: none;
    }
  `,
};

describe('overlay styles', () => {
  test('PortalElement', async () => {
    const module = await compiled('components/portal/styles.module.scss');

    expect(readModule(module, ['root'])).toEqual(
      renderFormer(FormerPortalElement, {}),
    );
  });

  test('Backdrop, with the touch query of adaptive()', async () => {
    const module = await compiled('components/backdrop/styles.module.scss');
    const cascade = readModule(module, ['root']);

    expect(cascade).toEqual(renderFormer(FormerBackdrop, {}));
    expect(cascade['&']['z-index']).toBe(String(theme.zIndex.backdrop));
    expect(Object.keys(cascade)).toEqual([
      '&',
      'only screen and (hover: none) and (pointer: coarse) &',
    ]);
  });

  test('Modal, for every scrollModal, align and closing', async () => {
    const module = await compiled('components/modal/styles.module.scss');

    [false, true].forEach((scrollModal) => {
      (['center', 'flex-start'] as const).forEach((align) => {
        [false, true].forEach((closing) => {
          const classNames = [
            'root',
            ...(scrollModal ? ['scroll'] : []),
            ...(scrollModal && align === 'flex-start'
              ? ['align-flex-start']
              : []),
            ...(closing ? ['closing'] : []),
          ];

          expect(
            readModule(module, classNames),
            `${scrollModal} ${align} ${closing}`,
          ).toEqual(
            renderFormer(FormerModal, {
              $scrollbarEnabled: scrollModal,
              $align: align,
              $closing: closing,
            }),
          );
        });
      });
    });
  });

  test('ModalWindow, every part', async () => {
    const module = await compiled(
      'components/modal/modal-window/styles.module.scss',
    );

    expect(Object.keys(module.classes)).toEqual(Object.keys(formerModalWindow));
    Object.entries(formerModalWindow).forEach(([name, Former]) => {
      expect(readModule(module, [name]), name).toEqual(
        renderFormer(Former, {}),
      );
    });
  });

  test('Drawer, every part', async () => {
    const module = await compiled('components/drawer/styles.module.scss');

    expect(Object.keys(module.classes).sort()).toEqual(
      Object.keys(formerDrawer).sort(),
    );
    Object.entries(formerDrawer).forEach(([name, Former]) => {
      expect(readModule(module, [name], ['_opened']), name).toEqual(
        renderFormer(Former, {}),
      );
    });
  });
});
