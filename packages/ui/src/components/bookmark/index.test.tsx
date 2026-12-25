import React from 'react';
import path from 'path';
import postcss from 'postcss';
import { describe, test, expect, afterEach, beforeEach, vi } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import {
  css,
  ServerStyleSheet,
  styled,
  ThemeProvider,
} from 'styled-components';
import { customRender } from '@/ui/tests';
import { standardDark } from '@/ui/theme';
import {
  AddBookmarkButton,
  Bookmark,
  BookmarkCard,
  BookmarkCardActions,
  BookmarkCardBody,
  BookmarkCardChat,
  BookmarkCardChatList,
  BookmarkCardChats,
  BookmarkCardContent,
  BookmarkCardDeleteAction,
  BookmarkCardEditAction,
  BookmarkCardHead,
  BookmarkCardMain,
  BookmarkCardName,
  BookmarkCardStyled,
  BookmarkList,
  BookmarkListContent,
  BookmarkListScrollbarWrapper,
  Bookmarks,
  BookmarksContent,
  BookmarksStyled,
  BookmrakCardLine,
} from './index';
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

  test('keeps the rules of the former styled component', async () => {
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
    expect(rules['.bh-bookmark__skeleton']).toEqual({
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
      actions: 'bh-bookmark-card__actions',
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
        actions={
          <BookmarkCardActions>
            <BookmarkCardEditAction />
            <BookmarkCardDeleteAction />
          </BookmarkCardActions>
        }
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
    expect(parts.head.lastElementChild).toHaveClass(
      'bh-bookmark-card__actions',
    );
    expect(parts.head.querySelectorAll('button')).toHaveLength(2);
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

  test('the actions show while the card is hovered and on a touch screen', async () => {
    const rules = await readRules('card/styles.module.scss');

    expect(rules['.bh-bookmark-card .bh-bookmark-card__actions']).toEqual({
      visibility: 'hidden',
    });
    expect(rules['.bh-bookmark-card:hover .bh-bookmark-card__actions']).toEqual(
      { visibility: 'visible' },
    );
    expect(
      rules[
        '@media only screen and (hover: none) and (pointer: coarse) .bh-bookmark-card .bh-bookmark-card__actions'
      ],
    ).toEqual({ visibility: 'visible !important' });
    expect(
      rules[
        '@media (min-width: 601px) and (max-width: 1060px) .bh-bookmark-card'
      ],
    ).toEqual({
      'max-width': expect.stringContaining('341px'),
    });
  });

  test('the selector of the actions is their class', () => {
    expect(
      css`
        ${BookmarkCardActions} {
          color: red;
        }
      `.join(''),
    ).toContain('.bh-bookmark-card__actions {');
  });

  test('the deprecated parts render the classes of the card', () => {
    const { container } = customRender(
      <BookmarkCardStyled $skeleton={false}>
        <BookmarkCardContent>
          <BookmrakCardLine
            $skeleton={false}
            $color="red"
          />
          <BookmarkCardMain>
            <BookmarkCardHead>
              <BookmarkCardName>Учёба</BookmarkCardName>
            </BookmarkCardHead>
            <BookmarkCardBody>
              <BookmarkCardChats>
                <BookmarkCardChatList />
              </BookmarkCardChats>
            </BookmarkCardBody>
          </BookmarkCardMain>
        </BookmarkCardContent>
      </BookmarkCardStyled>,
    );
    const own = customRender(
      <BookmarkCard
        name="Учёба"
        color="red"
      />,
    );
    const parts = getParts(container.firstElementChild!);
    const ownParts = getParts(own.container.firstElementChild!);
    const bhClasses = (element: Element) =>
      Array.from(element.classList).filter((name) => name.startsWith('bh-'));

    (['root', 'content', 'line', 'main', 'head', 'body'] as const).forEach(
      (part) => {
        expect(bhClasses(parts[part]), part).toEqual(bhClasses(ownParts[part]));
      },
    );
    expect(
      parts.line.style.getPropertyValue('--bothub-bookmark-card-color'),
    ).toBe('red');
    expect(bhClasses(parts.head.firstElementChild!)).toEqual(
      bhClasses(ownParts.head.firstElementChild!),
    );
  });
});

describe('Bookmarks', () => {
  test('a scrolling list of the bookmarks and the add button', () => {
    const { container } = customRender(
      <Bookmarks
        className="custom"
        add={<AddBookmarkButton />}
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
      <Bookmarks add={<AddBookmarkButton />} />,
    );

    expect(container.querySelector('.bh-bookmark-list__list')).toBeNull();
    expect(container.querySelector('button')).not.toBeNull();
  });

  test('a styled() wrapper adds its class (nextjs-client)', () => {
    const TabsStyled = styled(Bookmarks)`
      width: 100%;
      overflow: hidden;
    `;
    const { container } = customRender(<TabsStyled />);
    const root = container.firstElementChild!;

    expect(root).toHaveClass('bh-bookmark-list');
    expect(root.classList.length).toBeGreaterThan(1);
  });

  test('the deprecated parts render the classes of the list', () => {
    const { container } = customRender(
      <BookmarksStyled>
        <BookmarksContent>
          <BookmarkList>
            <BookmarkListScrollbarWrapper>
              <BookmarkListContent>
                <Bookmark>Tab</Bookmark>
              </BookmarkListContent>
            </BookmarkListScrollbarWrapper>
          </BookmarkList>
        </BookmarksContent>
      </BookmarksStyled>,
    );
    const own = customRender(
      <Bookmarks>
        <Bookmark>Tab</Bookmark>
      </Bookmarks>,
    );
    const bhClasses = (root: Element) =>
      [root, ...Array.from(root.querySelectorAll('*'))].map((element) =>
        Array.from(element.classList)
          .filter((name) => name.startsWith('bh-'))
          .join(' '),
      );

    expect(bhClasses(container.firstElementChild!)).toEqual(
      bhClasses(own.container.firstElementChild!),
    );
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

describe('bookmark components', () => {
  test('render no styled-components CSS of their own', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(
          <ThemeProvider theme={standardDark}>
            <Bookmarks add="add">
              <Bookmark active>Active</Bookmark>
              <Bookmark>Tab</Bookmark>
              <Bookmark skeleton />
            </Bookmarks>
            <BookmarkCard
              name="Учёба"
              color="red"
            >
              <BookmarkCardChat name="Чат" />
              <BookmarkCardChat skeleton />
            </BookmarkCard>
            <BookmarkCard skeleton />
          </ThemeProvider>,
        ),
      );

      expect(html).toContain('bh-bookmark__active');
      expect(html).toContain('bh-bookmark-card__line');
      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
