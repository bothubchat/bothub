import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, screen } from '@testing-library/react';
import { customRender } from '@/ui/tests';
import { colorToRgba } from '@/ui/utils';
import { THEMES, ThemeProvider } from '@/ui/theme';
import type { Theme } from '@/ui/theme';
import {
  Message,
  MessageAvatar,
  MessageButton,
  MessageButtons,
  MessageProps,
  MessageTag,
  MessageTags,
  MessageTransaction,
} from '.';
import classes from './styles.module.scss';

const TIME = new Date(2026, 0, 1, 9, 5).getTime();

const allProps: MessageProps = {
  id: 'message',
  name: 'Claude',
  tags: <MessageTag>sonnet</MessageTag>,
  avatar: <MessageAvatar />,
  timestamp: TIME,
  transaction: <MessageTransaction>12 caps</MessageTransaction>,
  attachments: <span>contract.pdf</span>,
  buttons: (
    <MessageButtons>
      <MessageButton>Continue</MessageButton>
    </MessageButtons>
  ),
  version: 1,
  totalVersions: 2,
  copyTooltipLabel: 'Copy',
  menuText: 'Menu',
  onCopy: () => {},
};

const renderMessage = (props: MessageProps = {}) => {
  const { container } = customRender(<Message {...props}>Hello</Message>);
  const find = (name: keyof typeof classes) =>
    container.querySelector<HTMLElement>(`.${classes[name]}`);

  return {
    container,
    find,
    root: find('root')!,
    /** The classes of the module on the part. */
    classesOf: (name: keyof typeof classes) =>
      [...(find(name)?.classList ?? [])].filter((className) =>
        /^bh-message(__|$)/.test(className),
      ),
  };
};

const local = (...names: (keyof typeof classes)[]) =>
  names.map((name) => classes[name]);

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}

      unobserve() {}

      disconnect() {}
    },
  );
  // jsdom has no CSS.supports, which Message asks about its color.
  vi.stubGlobal('CSS', {
    supports: (_property: string, value: string) => value !== 'not-a-color',
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('Message classes', () => {
  test('are those of the SCSS module', () => {
    expect(classes.root).toBe('bh-message');
    Object.entries(classes)
      .filter(([name]) => name !== 'root')
      .forEach(([name, className]) =>
        expect(className).toBe(`bh-message__${name}`),
      );
  });

  test('of a message of the user', () => {
    const { container, classesOf } = renderMessage({
      ...allProps,
      variant: 'user',
    });

    expect(container.firstElementChild!.className).toBe(
      local('wrapper', 'wrapper-user').join(' '),
    );
    expect(classesOf('column')).toEqual(local('column', 'column-user'));
    expect(classesOf('root')).toEqual(local('root', 'user'));
    expect(classesOf('content')).toEqual(local('content', 'content-user'));
    expect(classesOf('top')).toEqual(local('top', 'top-user'));
    expect(classesOf('sender')).toEqual(local('sender'));
    expect(classesOf('name')).toEqual(local('name', 'name-user'));
    expect(classesOf('avatar-wrapper')).toEqual(
      local('avatar-wrapper', 'avatar-wrapper-user'),
    );
    expect(classesOf('attachments')).toEqual(
      local('attachments', 'attachments-user'),
    );
    expect(classesOf('block-wrapper')).toEqual(local('block-wrapper'));
    expect(classesOf('block')).toEqual(local('block', 'block-user'));
    expect(classesOf('block-content')).toEqual(local('block-content'));
    // With `buttons`: the row must not cover them.
    expect(classesOf('bottom-panel')).toEqual(
      local('bottom-panel', 'bottom-panel-user'),
    );
    expect(classesOf('meta')).toEqual(local('meta'));
    expect(classesOf('block-transaction')).toEqual(
      local('block-transaction', 'reveal'),
    );
    expect(classesOf('buttons')).toEqual(local('buttons', 'buttons-user'));
  });

  test('of an answer', () => {
    const { container, classesOf } = renderMessage({
      ...allProps,
      variant: 'assistant',
    });

    expect(container.firstElementChild!.className).toBe(
      local('wrapper', 'wrapper-assistant').join(' '),
    );
    expect(classesOf('column')).toEqual(local('column', 'column-assistant'));
    expect(classesOf('root')).toEqual(local('root', 'assistant'));
    expect(classesOf('content')).toEqual(local('content', 'content-assistant'));
    expect(classesOf('top')).toEqual(local('top', 'top-assistant'));
    expect(classesOf('name')).toEqual(local('name'));
    expect(classesOf('avatar-wrapper')).toEqual(local('avatar-wrapper'));
    expect(classesOf('attachments')).toEqual(
      local('attachments', 'attachments-assistant'),
    );
    expect(classesOf('block')).toEqual(local('block'));
    expect(classesOf('bottom-panel')).toEqual(
      local('bottom-panel', 'bottom-panel-assistant'),
    );
    expect(classesOf('meta')).toEqual(local('meta', 'meta-assistant'));
    expect(classesOf('block-transaction')).toEqual(local('block-transaction'));
    expect(classesOf('buttons')).toEqual(local('buttons'));
  });

  test('of a message with less in it', () => {
    const user = renderMessage({ variant: 'user' });

    // Without `buttons` the row of a bubble goes into the gap after it.
    expect(user.classesOf('bottom-panel')).toEqual(
      local('bottom-panel', 'bottom-panel-user', 'bottom-panel-overlap'),
    );
    expect(user.classesOf('avatar-wrapper')).toEqual(
      local('avatar-wrapper', 'avatar-wrapper-user', 'avatar-wrapper-nameless'),
    );
    expect(user.find('top')).toBeNull();
    expect(user.find('attachments')).toBeNull();
    expect(user.find('buttons')).toBeNull();
    cleanup();

    const answer = renderMessage({ variant: 'assistant' });

    expect(answer.classesOf('bottom-panel')).toEqual(
      local('bottom-panel', 'bottom-panel-assistant'),
    );
    expect(answer.classesOf('avatar-wrapper')).toEqual(
      local('avatar-wrapper', 'avatar-wrapper-nameless'),
    );
  });

  test('forkSelected outlines the message', () => {
    const { container } = renderMessage({
      variant: 'assistant',
      forkSelected: true,
    });

    expect(container.firstElementChild).toHaveClass(classes['fork-selected']);
  });

  test('className goes to the message, after its own classes', () => {
    const { root } = renderMessage({ className: 'custom', timestamp: TIME });

    expect(root.className).toBe('bh-message bh-message__user custom');
    expect(root.getAttribute('data-date')).toBe(String(TIME));
  });
});

describe('the color of a message', () => {
  test('is a class for the colors with one, without an inline style', () => {
    (
      [
        [undefined, []],
        ['default', []],
        ['green', ['block-green']],
        ['purple', ['block-purple']],
        // The browser doesn't know it: the default one.
        ['not-a-color', []],
      ] as const
    ).forEach(([color, colorClasses]) => {
      const { find, classesOf } = renderMessage({ variant: 'user', color });

      expect(classesOf('block'), color).toEqual(
        local('block', 'block-user', ...colorClasses),
      );
      expect(find('block')).not.toHaveAttribute('style');
      cleanup();
    });
  });

  test('another one is set inline on a bubble', () => {
    const { find, classesOf } = renderMessage({
      variant: 'user',
      color: '#b3541e',
    });

    expect(classesOf('block')).toEqual(
      local('block', 'block-user', 'block-colored'),
    );
    expect(
      find('block')!.style.getPropertyValue('--bothub-message-background'),
    ).toBe('#b3541e');
  });

  test('an answer has no bubble to color', () => {
    ['green', '#b3541e'].forEach((color) => {
      const { find, classesOf } = renderMessage({
        variant: 'assistant',
        color,
      });

      expect(classesOf('block')).toEqual(local('block'));
      expect(find('block')).not.toHaveAttribute('style');
      cleanup();
    });
  });

  test('colors the name with the accents only', () => {
    (
      [
        ['default', []],
        ['green', ['name-green']],
        ['purple', ['name-purple']],
        ['#b3541e', []],
      ] as const
    ).forEach(([color, colorClasses]) => {
      const { classesOf } = renderMessage({
        name: 'Claude',
        variant: 'assistant',
        color,
      });

      expect(classesOf('name'), color).toEqual(local('name', ...colorClasses));
      cleanup();
    });
  });

  test('the tokens are the colors Message computed from the theme', () => {
    const themes: Theme[] = Object.values(THEMES).flatMap(({ dark, light }) => [
      dark,
      light,
    ]);

    expect(themes.length).toBeGreaterThan(20);
    themes.forEach(({ scheme, mode, colors, tokens }) => {
      const standardLight = scheme === 'standard' && mode === 'light';

      expect(tokens.messageUserBackground, `${scheme} ${mode}`).toBe(
        standardLight
          ? colorToRgba(colors.accent.primaryLight, 0.2)
          : colors.accent.primary,
      );
      expect(tokens.messageActionsText, `${scheme} ${mode}`).toBe(
        scheme === 'standard' || mode === 'light'
          ? tokens.textSecondary
          : colors.accent.primary,
      );
    });
  });

  test('of a custom theme reaches the message through its variables', () => {
    const { standard } = THEMES;
    const customTheme = {
      ...standard.light,
      scheme: 'custom' as const,
      colors: {
        ...standard.light.colors,
        custom: {
          ...standard.light.colors.custom,
          icon: '#ff8800',
          message: {
            ...standard.light.colors.custom.message,
            user: { background: '#0f9d58', text: '#ffffff' },
          },
        },
      },
    };
    customRender(
      <ThemeProvider
        scheme="custom"
        customTheme={customTheme}
      >
        <Message>Hello</Message>
      </ThemeProvider>,
    );
    const { style } = document.querySelector<HTMLElement>(
      '[data-bothub-theme]',
    )!;

    expect(
      style.getPropertyValue('--bothub-tokens-message-user-background'),
    ).toBe('#0f9d58');
    expect(style.getPropertyValue('--bothub-tokens-message-actions-text')).toBe(
      colorToRgba('#ff8800', 0.75),
    );
  });
});

describe('Message styles', () => {
  // The CSS of Typography and Avatar comes first (class-names.ts).
  test('win over the ones of Typography and Avatar', () => {
    const { find } = renderMessage({
      ...allProps,
      avatar: undefined,
      variant: 'assistant',
    });
    const cost = getComputedStyle(screen.getByText('12 caps'));

    expect(getComputedStyle(find('name')!).fontWeight).toBe('600');
    expect(getComputedStyle(find('name')!).color).toBe(
      'var(--bothub-tokens-text-strong)',
    );
    expect(cost.textTransform).toBe('uppercase');
    expect(cost.color).toBe('var(--bothub-tokens-text-secondary)');
    // An avatar without a child is round.
    expect(find('avatar')).toHaveClass('bh-avatar__rounded');
    expect(getComputedStyle(find('avatar')!).borderRadius).toContain('8px');
  });

  test('a bubble without content is hidden', () => {
    const { find } = renderMessage({ variant: 'user' });
    expect(getComputedStyle(find('block')!).display).toBe('flex');
    cleanup();

    customRender(
      <Message attachments={<span>contract.pdf</span>}>{null}</Message>,
    );
    expect(
      getComputedStyle(document.querySelector(`.${classes.block}`)!).display,
    ).toBe('none');
  });
});

describe('the exported parts', () => {
  test('add their classes to the given one and pass the rest on', () => {
    customRender(
      <>
        <MessageTags title="tags">
          <MessageTag title="tag">sonnet</MessageTag>
        </MessageTags>
        <MessageAvatar
          className="custom"
          title="avatar"
        />
        <MessageTransaction
          className="custom"
          title="transaction"
        >
          12 caps
        </MessageTransaction>
      </>,
    );

    expect(screen.getByTitle('tags').tagName).toBe('DIV');
    expect(screen.getByTitle('tag')).toHaveClass('bh-badge');
    expect(screen.getByTitle('avatar')).toHaveClass(classes.avatar, 'custom');
    expect(screen.getByTitle('transaction')).toHaveClass(
      'bh-typography__body-m-regular',
      classes.transaction,
      'custom',
    );
  });
});
