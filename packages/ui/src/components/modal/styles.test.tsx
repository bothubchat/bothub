// @vitest-environment node
import path from 'path';
import postcss from 'postcss';
import * as sass from 'sass';
import { describe, expect, test } from 'vitest';
import { standardDark as theme, themeVar } from '@/ui/theme';
import { scaleValue } from '@/ui/styles/scale/static';
// The build pipeline of the package, the one Storybook and Vitest run too.
// eslint-disable-next-line import/no-relative-packages
import { compileScss } from '../../../build/scss';

// The SCSS modules of the overlays (Portal, Backdrop, Modal, ModalWindow,
// Drawer): for every combination of props, the declarations an element gets,
// per selector and media query, are the ones written below.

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

/** The cascade of styles written for one element, scaled like the build. */
const readExpected = (styles: string): Cascade =>
  readCascade(sass.compileString(`.probe { ${styles} }`).css, ['probe'], true);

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
  // `._opened` of Drawer: a global class, part of the selector.
  expect(globalClassNames.every((name) => !(name in classes))).toBe(true);

  return cascade;
};

const { zIndex, tablet, mobile } = theme;

const portalStyles = `
  top: 0;
  left: 0;
  position: absolute;
  top: 0;
  left: 0;
`;

const backdropStyles = `
  display: flex;
  justify-content: center;
  align-items: center;
  position: fixed;
  top: 0px;
  bottom: 0px;
  left: 0px;
  right: 0px;
  background: rgba(0, 0, 0, 0.55);
  transition: opacity 500ms cubic-bezier(0.24, 0.17, 0.16, 0.95);
  /* Constant: only the opacity is animated */
  backdrop-filter: blur(5px);
  -webkit-backdrop-filter: blur(5px);
  z-index: ${zIndex.backdrop};
  cursor: pointer;
  overflow: auto;
  /* A full screen blur is too heavy for phones and tablets */
  @media only screen and (hover: none) and (pointer: coarse) {
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }
`;

const getModalStyles = (
  scrollModal: boolean,
  align: 'center' | 'flex-start',
  closing: boolean,
) => `
  display: flex;
  justify-content: center;
  align-items: ${scrollModal ? align : 'center'};
  position: fixed;
  inset: 0;
  z-index: ${zIndex.modal};
  ${scrollModal ? 'padding-top: 16px; padding-bottom: 16px;' : ''}
  ${closing ? 'pointer-events: none;' : ''}
`;

const modalWindowStyles = {
  root: `
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: flex-start;
    width: 100%;
    max-width: 494px;
    overflow: hidden;
    background: ${themeVar('colors.grayScale.gray3')};
    border: 1px solid ${themeVar('colors.grayScale.gray2')};
    border-radius: 17px;
    position: relative;
    z-index: ${zIndex.modal};
    transition: opacity 200ms linear, transform 200ms linear;
    &:focus {
      outline: none;
    }
    @media (max-width: ${mobile.maxWidth}) {
      margin: 0px 10px;
    }
  `,
  body: `
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: flex-start;
    padding: 20px;
    padding-right: 10px;
    width: 100%;
    box-sizing: border-box;

    @media (max-width: ${tablet.maxWidth}) {
      padding: 18px;
      padding-right: 9px;
    }

    @media (max-width: ${mobile.maxWidth}) {
      padding: 14px 18px;
      padding-right: 9px;
    }
  `,
  title: `
    font-weight: 700;
    font-size: 22px;
    line-height: 29px;
    margin-bottom: 20px;

    @media (max-width: ${tablet.maxWidth}) {
      font-size: 20px;
      line-height: 26px;
      margin-bottom: 18px;
    }

    @media (max-width: ${mobile.maxWidth}) {
      font-size: 18px;
      line-height: 24px;
      margin-bottom: 14px;
    }
  `,
  'close-button': `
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
      fill: ${themeVar('colors.grayScale.gray1')};
    }

    &:hover path {
      fill: ${themeVar('tokens.accentContrast')};
    }

    @media (max-width: ${mobile.maxWidth}) {
      > svg {
        width: 18px;
        height: 18px;
      }
    }
  `,
  'body-content': `
    display: flex;
    width: 100%;
    height: 100%;
  `,
  // A Scrollbar: its own CSS is not here.
  'body-scrollbar': `
    display: flex;
    width: 100%;
    height: 100%;
    max-height: 80vh;
  `,
  content: `
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: flex-start;
    width: 100%;
    padding-right: 10px;

    @media (max-width: ${tablet.maxWidth}) {
      padding-right: 9px;
    }
  `,
};

const drawerStyles = {
  overlay: `
    position: fixed;
    pointer-events: auto;
    width: 100%;
    height: 100%;
    inset: 0;
    background-color: rgba(0, 0, 0, 0.65);
    transition: opacity 0.2s linear;
    z-index: ${zIndex.modal - 1};
    opacity: 0;
    &:not(._opened) {
      pointer-events: none;
    }
    &._opened {
      opacity: 1;
    }
  `,
  root: `
    padding: 56px 20px 20px 20px;
    z-index: ${zIndex.modal - 1};
    background-color: ${themeVar('colors.grayScale.gray4')};
    height: 100%;
    position: fixed;
    top: 0;
    width: 470px;
    right: -470px;
    transition: transform 0.2s linear;
    &._opened {
      transform: translateX(-100%);
    }
    @media (max-width: ${mobile.maxWidth}) {
      width: 100%;
      right: -100%;
    }
  `,
  header: `
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 2rem;
  `,
  'close-button': `
    margin-left: auto;
    outline: none;
    background: none;
    border: none;
    cursor: pointer;
    &:hover {
      path {
        fill: ${themeVar('colors.base.white')};
      }
    }
  `,
  content: `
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

    expect(readModule(module, ['root'])).toEqual(readExpected(portalStyles));
  });

  test('Backdrop, without a blur on a touch screen', async () => {
    const module = await compiled('components/backdrop/styles.module.scss');
    const cascade = readModule(module, ['root']);

    expect(cascade).toEqual(readExpected(backdropStyles));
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
          ).toEqual(readExpected(getModalStyles(scrollModal, align, closing)));
        });
      });
    });
  });

  test('ModalWindow, every part', async () => {
    const module = await compiled(
      'components/modal/modal-window/styles.module.scss',
    );

    expect(Object.keys(module.classes)).toEqual(Object.keys(modalWindowStyles));
    Object.entries(modalWindowStyles).forEach(([name, styles]) => {
      expect(readModule(module, [name]), name).toEqual(readExpected(styles));
    });
  });

  test('Drawer, every part', async () => {
    const module = await compiled('components/drawer/styles.module.scss');

    expect(Object.keys(module.classes).sort()).toEqual(
      Object.keys(drawerStyles).sort(),
    );
    Object.entries(drawerStyles).forEach(([name, styles]) => {
      expect(readModule(module, [name], ['_opened']), name).toEqual(
        readExpected(styles),
      );
    });
  });
});
