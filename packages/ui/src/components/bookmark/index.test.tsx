import React from 'react';
import path from 'path';
import postcss from 'postcss';
import { describe, test, expect, afterEach, beforeEach, vi } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { customRender } from '@/ui/tests';
import { Bookmark, BookmarkCard, BookmarkCardChat, Bookmarks } from './index';
import classes from './styles.module.scss';
import cardClasses from './card/styles.module.scss';
import listClasses from './list/styles.module.scss';

beforeEach(() => {
  // jsdom has no ResizeObserver, the scrollbar of Bookmarks needs it
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}

      unobserve() {}

      disconnect() {}
    },
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

/** The declarations of every rule of a compiled module, by media and selector. */
const readRules = async (
  module: string,
): Promise<Record<string, Record<string, string>>> => {
  const { compileScss } = await import('../../../build/scss');
  const { css: cssText } = await compileScss(
    path.join(__dirname, module),
    path.resolve(__dirname, '../..'),
  );
  const rules: Record<string, Record<string, string>> = {};
  postcss.parse(cssText).walkRules((rule) => {
    const parent = rule.parent as postcss.AtRule | postcss.Root;
    const selector = rule.selectors.join(', ');
    const key =
      parent.type === 'atrule'
        ? `@${parent.name} ${parent.params} ${selector}`
        : selector;
    rule.walkDecls(({ prop, value, important }) => {
      rules[key] = {
        ...rules[key],
        [prop]: important ? `${value} !important` : value,
      };
    });
  });
  return rules;
};

describe('Bookmark', () => {
  test('closing does not activate the bookmark', () => {
    const onClick = vi.fn();
    const onClose = vi.fn();

    customRender(
      <Bookmark
        closeAriaLabel="close"
        onClick={onClick}
        onClose={onClose}
      >
        Tab
      </Bookmark>,
    );

    fireEvent.click(screen.getByLabelText('close'));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();

    fireEvent.click(screen.getByText('Tab'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test('a middle click closes the bookmark', () => {
    const onClose = vi.fn();
    customRender(<Bookmark onClose={onClose}>Tab</Bookmark>);

    fireEvent(
      screen.getByText('Tab').parentElement!,
      new MouseEvent('auxclick', { bubbles: true, button: 1 }),
    );
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('active, skeleton and the hover are classes', () => {
    const { container } = customRender(
      <>
        <Bookmark>Tab</Bookmark>
        <Bookmark active>Active</Bookmark>
        <Bookmark skeleton />
        <Bookmark
          className="custom"
          disableClose
        >
          Custom
        </Bookmark>
      </>,
    );
    const [tab, active, skeleton, custom] = Array.from(
      container.children,
    ).slice(0, 4);

    expect(tab.tagName).toBe('SPAN');
    expect(tab.getAttribute('class')).toBe(
      'bh-bookmark bh-bookmark__hoverable',
    );
    expect(active.getAttribute('class')).toBe(
      'bh-bookmark bh-bookmark__active',
    );
    expect(skeleton.getAttribute('class')).toBe(
      'bh-bookmark bh-bookmark__skeleton',
    );
    expect(custom.getAttribute('class')).toBe(
      'bh-bookmark bh-bookmark__hoverable custom',
    );
    expect(screen.getByText('Tab')).toHaveClass(
      'bh-typography__body-m-semibold',
      'bh-bookmark__name',
    );
    expect(tab.querySelector('button')).toHaveClass(
      'bh-button__text',
      'bh-button__text-icon',
    );
    expect(custom.querySelector('button')).toBeNull();
    expect(skeleton.querySelectorAll('.bh-skeleton')).toHaveLength(2);
  });

  test('the colors, the hover and the pulse are rules of the module', async () => {
    const rules = await readRules('styles.module.scss');

    expect(rules['.bh-bookmark .bh-bookmark__name']).toEqual({
      color: 'var(--bothub-colors-gray-scale-gray1)',
    });
    expect(rules['.bh-bookmark svg path']).toEqual({
      fill: 'var(--bothub-colors-gray-scale-gray1) !important',
    });
    expect(rules['.bh-bookmark__active .bh-bookmark__name']).toEqual({
      color: 'var(--bothub-colors-base-white)',
    });
    expect(rules['.bh-bookmark__hoverable:hover']).toEqual({
      'box-shadow': '0px 0px 0px 1px var(--bothub-colors-gray-scale-gray3)',
    });
    // One outline over the other, whose opacity is animated.
    expect(
      rules['.bh-bookmark__skeleton::before, .bh-bookmark__skeleton::after'],
    ).toMatchObject({
      'box-shadow': '0px 0px 0px 1px var(--bothub-colors-gray-scale-gray5)',
    });
    expect(rules['.bh-bookmark__skeleton::after']).toEqual({
      'box-shadow': '0px 0px 0px 1px var(--bothub-colors-gray-scale-gray1)',
      opacity: '0',
      animation: 'bh-bookmark__pulse 2s infinite forwards',
    });
  });
});

describe('BookmarkCard', () => {
  const getParts = (root: Element) => {
    const content = root.firstElementChild as HTMLElement;
    const [line, main] = Array.from(content.children) as HTMLElement[];
    const [head, body] = Array.from(main.children) as HTMLElement[];

    return { root: root as HTMLElement, content, line, main, head, body };
  };

  test('the classes are those of the SCSS modules', () => {
    expect(cardClasses).toEqual({
      root: 'bh-bookmark-card',
      skeleton: 'bh-bookmark-card__skeleton',
      content: 'bh-bookmark-card__content',
      line: 'bh-bookmark-card__line',
      'line-skeleton': 'bh-bookmark-card__line-skeleton',
      main: 'bh-bookmark-card__main',
      head: 'bh-bookmark-card__head',
      body: 'bh-bookmark-card__body',
      name: 'bh-bookmark-card__name',
      chats: 'bh-bookmark-card__chats',
      'chat-list': 'bh-bookmark-card__chat-list',
    });
    expect(classes.root).toBe('bh-bookmark');
    expect(listClasses.root).toBe('bh-bookmark-list');
  });

  test('renders its parts with classes, `color` through a custom property', () => {
    const onClick = vi.fn();
    const { container } = customRender(
      <BookmarkCard
        name="Учёба"
        color="#F29C1C"
        actions={<button type="button">edit</button>}
        onClick={onClick}
      >
        <BookmarkCardChat name="Чат" />
      </BookmarkCard>,
    );
    const parts = getParts(container.firstElementChild!);

    fireEvent.click(parts.root);

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(parts.root.getAttribute('class')).toBe('bh-bookmark-card');
    expect(parts.line.getAttribute('class')).toBe('bh-bookmark-card__line');
    expect(
      parts.line.style.getPropertyValue('--bothub-bookmark-card-color'),
    ).toBe('#F29C1C');
    expect(screen.getByText('Учёба')).toHaveClass(
      'bh-typography__body-m-semibold',
      'bh-bookmark-card__name',
    );
    expect(parts.head.lastElementChild).toHaveTextContent('edit');
    expect(screen.getByText('Чат').parentElement).toHaveClass(
      'bh-bookmark-card-chat',
    );
    expect(
      screen.getByText('Чат').parentElement!.parentElement!.className,
    ).toBe('bh-bookmark-card__chat-list');
  });

  test('a skeleton has a skeleton line and name', () => {
    const { container } = customRender(
      <BookmarkCard skeleton>
        <BookmarkCardChat skeleton />
      </BookmarkCard>,
    );
    const parts = getParts(container.firstElementChild!);

    expect(parts.root.getAttribute('class')).toBe(
      'bh-bookmark-card bh-bookmark-card__skeleton',
    );
    expect(parts.line).toHaveClass(
      'bh-skeleton',
      'bh-skeleton__rectangular',
      'bh-bookmark-card__line',
      'bh-bookmark-card__line-skeleton',
    );
    expect(
      parts.head.querySelector('.bh-bookmark-card__name > .bh-skeleton'),
    ).not.toBeNull();
    expect(
      container.querySelector('.bh-bookmark-card-chat .bh-skeleton'),
    ).not.toBeNull();
  });

  test('the width of the card on a tablet', async () => {
    const rules = await readRules('card/styles.module.scss');

    expect(
      rules[
        '@media (min-width: 601px) and (max-width: 1060px) .bh-bookmark-card'
      ],
    ).toEqual({
      'max-width': expect.stringContaining('341px'),
    });
  });
});

describe('Bookmarks', () => {
  test('a scrolling list of the bookmarks and the add button', () => {
    const { container } = customRender(
      <Bookmarks
        className="custom"
        add={<button type="button">add</button>}
        aria-label="Закладки"
      >
        <Bookmark>Tab</Bookmark>
      </Bookmarks>,
    );
    const root = container.firstElementChild!;
    const scrollbar = root.querySelector('.bh-scrollbar')!;

    expect(root.getAttribute('class')).toBe('bh-bookmark-list custom');
    expect(root.firstElementChild).toHaveClass('bh-bookmark-list__content');
    expect(scrollbar).toHaveClass(
      'bh-scrollbar__secondary',
      'bh-scrollbar__size-6',
      'bh-bookmark-list__scrollbar',
    );
    expect(scrollbar.closest('.bh-bookmark-list__list')).not.toBeNull();
    expect(screen.getByLabelText('Закладки')).toHaveClass(
      'bh-bookmark-list__list-content',
    );
    expect(screen.getByLabelText('Закладки').parentElement).toBe(scrollbar);
    expect(root.firstElementChild!.lastElementChild!.tagName).toBe('BUTTON');
  });

  test('without bookmarks, only the add button', () => {
    const { container } = customRender(
      <Bookmarks add={<button type="button">add</button>} />,
    );

    expect(container.querySelector('.bh-bookmark-list__list')).toBeNull();
    expect(container.querySelector('button')).not.toBeNull();
  });

  test('the scrollbar keeps its padding', async () => {
    const rules = await readRules('list/styles.module.scss');

    expect(rules['.bh-bookmark-list__scrollbar']).toEqual({
      display: 'flex',
      overflow: 'auto',
      'padding-left': expect.stringContaining('20px'),
      'padding-bottom': expect.stringContaining('8px'),
    });
  });
});
