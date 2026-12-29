import React from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet, styled } from 'styled-components';
import { customRender, TestProvider } from '@/ui/tests';
import { standardLight, ThemeProvider } from '@/ui/theme';
import { MessageActions } from '.';
import { ActionButton } from './action-button';
import {
  getMessageActionsButtonClassName,
  getMessageActionsModalClassName,
} from './class-names';
import classes from './styles.module.scss';
import copyButtonClasses from './copy-button/styles.module.scss';
import sheetClasses from './sheet/styles.module.scss';

const mockPhone = () =>
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('max-width'),
  }));

/** jsdom has no layout: a row for `visible` actions of 32px and the menu. */
const mockRow = (width: number) =>
  vi
    .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
    .mockImplementation(function getRect(this: HTMLElement) {
      return new DOMRect(0, 0, this.tagName === 'BUTTON' ? 32 : width, 32);
    });

const renderActions = (
  props: Partial<React.ComponentProps<typeof MessageActions>> = {},
) => {
  const { container } = customRender(
    <MessageActions
      id="1"
      message="Hello"
      variant="assistant"
      disableEncryption
      disableDownload
      menuAriaLabel="Menu"
      copyTooltipLabel="Copy"
      updateTooltipLabel="Regenerate"
      copyPlainText="Copy plain"
      onPlainTextCopy={() => {}}
      {...props}
    />,
  );
  return { container, row: container.firstElementChild as HTMLElement };
};

const openMenu = () => fireEvent.click(screen.getByLabelText('Menu'));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('the classes of the actions', () => {
  test('are those of the SCSS modules', () => {
    (
      [
        [classes, 'bh-message-actions'],
        [sheetClasses, 'bh-message-actions-sheet'],
        [copyButtonClasses, 'bh-message-actions-copy-button'],
      ] as const
    ).forEach(([moduleClasses, block]) =>
      Object.entries(moduleClasses).forEach(([name, className]) =>
        expect(className).toBe(name === 'root' ? block : `${block}__${name}`),
      ),
    );
  });

  test('of the row: under a bubble it is lower and shows on hover', () => {
    const answer = renderActions().row;

    expect(answer.className).toBe(
      'bh-message-actions bh-message-actions__assistant',
    );
    expect(answer).not.toHaveAttribute('data-message-reveal');
    expect(answer.firstElementChild!.className).toBe(classes.list);
    expect(answer.lastElementChild!.className).toBe(classes.menu);
    expect(screen.getByLabelText('Copy').className).toBe(
      `${classes.button} ${classes['button-regular']}`,
    );
    cleanup();

    const user = renderActions({ variant: 'user' }).row;

    expect(user.className).toBe(
      'bh-message-actions bh-message-actions__user bh-message__reveal',
    );
    expect(user.getAttribute('data-message-reveal')).toBe('true');
    expect(screen.getByLabelText('Copy').className).toBe(
      `${classes.button} ${classes['button-compact']}`,
    );
  });

  test('of a button: its size and the pressed state', () => {
    const { button } = classes;
    const regular = classes['button-regular'];
    const compact = classes['button-compact'];
    const active = classes['button-active'];

    expect(getMessageActionsButtonClassName(undefined, undefined)).toBe(
      `${button} ${regular}`,
    );
    expect(getMessageActionsButtonClassName(true, false)).toBe(
      `${button} ${regular} ${active}`,
    );
    expect(getMessageActionsButtonClassName(false, true)).toBe(
      `${button} ${compact}`,
    );
    expect(getMessageActionsButtonClassName(true, true)).toBe(
      `${button} ${compact} ${active}`,
    );
  });

  test('of the menu: to the right of an answer, to the left of a bubble', () => {
    const { modal } = classes;
    const below = classes['modal-below'];
    const above = classes['modal-above'];
    const right = classes['modal-right'];
    const left = classes['modal-left'];

    expect(getMessageActionsModalClassName('assistant', false, false)).toBe(
      `${modal} ${below} ${right}`,
    );
    expect(getMessageActionsModalClassName('assistant', true, true)).toBe(
      `${modal} ${above} ${left}`,
    );
    expect(getMessageActionsModalClassName('user', false, true)).toBe(
      `${modal} ${above} ${left}`,
    );
    expect(getMessageActionsModalClassName('user', true, false)).toBe(
      `${modal} ${below} ${right}`,
    );
  });

  test('the icons with a color of their own have the one of the row', () => {
    renderActions({ disableDownload: false, downloadTooltipLabel: 'Download' });
    const icon = screen.getByLabelText('Download').querySelector('svg')!;

    expect(icon.style.color).toBe('var(--bothub-tokens-message-actions-text)');
  });
});

describe('the menu of the actions', () => {
  test('has the classes of its items', () => {
    mockRow(100);
    renderActions({
      addon: (
        <>
          <ActionButton
            tooltipLabel="Like"
            active
          >
            <i>+</i>
          </ActionButton>
          <ActionButton
            tooltipLabel="Speak"
            disabled
          >
            <i>-</i>
          </ActionButton>
        </>
      ),
    });
    openMenu();
    const menu = screen.getByRole('menu');
    const like = screen.getByRole('menuitem', { name: /Like/ });
    const speak = screen.getByRole('menuitem', { name: /Speak/ });
    const plain = screen.getByRole('menuitem', { name: 'Copy plain' });

    expect(menu.className).toBe(
      getMessageActionsModalClassName('assistant', false, false),
    );
    expect(like.className).toBe(
      `${classes.option} ${classes['option-active']}`,
    );
    expect(speak.className).toBe(classes.option);
    expect(speak).toBeDisabled();
    // The actions that went to the menu, the divider, the items of the menu.
    expect(speak.nextElementSibling!.className).toBe(classes.divider);
    expect(speak.nextElementSibling!.nextElementSibling).toBe(plain);
    [like, plain].forEach((option) =>
      expect(option.firstElementChild!.className).toBe(
        classes['option-content'],
      ),
    );

    const text = screen.getByText('Like');
    expect(text).toHaveClass('bh-typography__body-m-regular');
    // The CSS of Typography comes first (class-names.ts).
    expect(getComputedStyle(text).fontSize).toContain('13px');
  });

  test('has the classes of the sheet on a phone', () => {
    mockPhone();
    renderActions();
    openMenu();
    const sheet = screen.getByRole('dialog', { name: 'Menu' });

    expect(sheet.className).toBe(sheetClasses.root);
    expect(sheet.previousElementSibling!.className).toBe(sheetClasses.backdrop);
    expect([...sheet.children].map(({ className }) => className)).toEqual([
      sheetClasses.handle,
      sheetClasses.title,
      sheetClasses.list,
    ]);
    // The items the module of the sheet makes larger.
    const option = screen.getByRole('menuitem', { name: 'Copy plain' });
    expect(option.parentElement!.className).toBe(sheetClasses.list);
    expect(option).toHaveClass('bh-message-actions__option');
  });

  // The sheet renders in `body`, outside the wrapper of a nested provider.
  test('the sheet keeps the colors of a nested theme', () => {
    mockPhone();
    customRender(
      <ThemeProvider mode="light">
        <MessageActions
          variant="assistant"
          menuAriaLabel="Menu"
          copyPlainText="Copy plain"
          onPlainTextCopy={() => {}}
        />
      </ThemeProvider>,
    );
    openMenu();
    const scope = screen.getByRole('dialog').parentElement!;

    expect(scope.parentElement).toBe(document.body);
    expect(scope.style.getPropertyValue('--bothub-tokens-surface-raised')).toBe(
      standardLight.tokens.surfaceRaised,
    );
  });
});

describe('MessageActionButton', () => {
  test('passes the DOM props and the ref on', () => {
    const ref =
      React.createRef<HTMLButtonElement>() as React.MutableRefObject<HTMLButtonElement | null>;
    const onMouseEnter = vi.fn();
    customRender(
      <ActionButton
        ref={ref}
        tooltipLabel="Like"
        active
        aria-pressed
        onMouseEnter={onMouseEnter}
      >
        +
      </ActionButton>,
    );
    const button = screen.getByLabelText('Like');
    fireEvent.mouseEnter(button);

    expect(ref.current).toBe(button);
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(button).toHaveClass(classes['button-active']);
    expect(onMouseEnter).toHaveBeenCalledTimes(1);
  });

  test('a styled() wrapper adds its class and picks the element', () => {
    const Styled = styled(ActionButton)`
      opacity: 0.3;
    `;
    customRender(
      <>
        <Styled tooltipLabel="Like">+</Styled>
        <Styled
          tooltipLabel="Open"
          forwardedAs="a"
        >
          +
        </Styled>
      </>,
    );
    const button = screen.getByLabelText('Like');

    expect(button.className).toMatch(
      /^bh-message-actions__button bh-message-actions__button-regular \S+/,
    );
    expect(getComputedStyle(button).opacity).toBe('0.3');
    expect(screen.getByLabelText('Open').tagName).toBe('A');
  });
});

test('the actions render no CSS of styled-components', () => {
  const getCss = (element?: React.ReactElement) => {
    const sheet = new ServerStyleSheet();
    try {
      renderToString(
        sheet.collectStyles(<TestProvider>{element}</TestProvider>),
      );
      return sheet.getStyleTags();
    } finally {
      sheet.seal();
    }
  };

  expect(
    getCss(
      <MessageActions
        variant="assistant"
        disableFork={false}
        disableDownload={false}
        disableEncryption={false}
        hasCacheTokens
        addon={<ActionButton active>+</ActionButton>}
      />,
    ),
  ).toBe(getCss());
});
