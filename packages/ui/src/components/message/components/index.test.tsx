import React, { createRef } from 'react';
import { afterEach, describe, expect, test } from 'vitest';
import { cleanup } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { css, ServerStyleSheet, styled } from 'styled-components';
import { customRender, TestProvider } from '@/ui/tests';
import { MessageProvider } from '../context';
import type { MessageVariant } from '../types';
import {
  MessageBlockquote,
  MessageBlockquoteStyled,
  MessageBold,
  MessageBoldStyled,
  MessageCite,
  MessageCiteStyled,
  MessageHr,
  MessageHrStyled,
  MessageInlineCode,
  MessageInlineCodeStyled,
  MessageItalic,
  MessageItalicStyled,
  MessageLink,
  MessageLinkStyled,
  MessageList,
  MessageListItem,
  MessageListItemStyled,
  MessageListStyled,
  MessageParagraph,
  MessageParagraphStyled,
  MessagePre,
  MessageStrike,
  MessageStrikeStyled,
  MessageTable,
  MessageTableBody,
  MessageTableCell,
  MessageTableCellStyled,
  MessageTableCellText,
  MessageTableContent,
  MessageTableHead,
  MessageTableHeadCell,
  MessageTableRow,
  MessageTableStyled,
  MessageTitle,
  MessageTitleStyled,
} from '.';

const block = 'bh-message-components';
const customColor = 'rgb(1, 2, 3)';

const renderIn = (
  node: React.ReactNode,
  {
    variant = 'assistant',
    color = 'default',
    mode = 'dark',
  }: { variant?: MessageVariant; color?: string; mode?: 'dark' | 'light' } = {},
) => {
  const { container } = customRender(
    <MessageProvider
      variant={variant}
      color={color}
      typing={false}
    >
      {node}
    </MessageProvider>,
    { providerProps: { theme: { mode }, children: null } },
  );
  return container.firstElementChild as HTMLElement;
};

/** The classes of the message: without those of Typography. */
const ownClasses = (element: Element | null) =>
  [...(element?.classList ?? [])]
    .filter((name) => !name.startsWith('bh-typography'))
    .map((name) => name.replace(`${block}__selection-`, '::'))
    .join(' ');

const messageColor = (element: HTMLElement) =>
  element.style.getPropertyValue('--bothub-message-color');

const texts = [
  ['MessageBold', MessageBold, 'B', 'bold', false],
  ['MessageItalic', MessageItalic, 'I', 'italic', true],
  ['MessageStrike', MessageStrike, 'DEL', 'strike', true],
  ['MessageLink', MessageLink, 'A', 'link', true],
] as const;

describe('message components', () => {
  afterEach(() => {
    cleanup();
  });

  describe.each(texts)('%s', (_name, Component, tag, name, hasColored) => {
    const root = `${block}-${name}`;

    test('has the classes of the color of the message', () => {
      const element = renderIn(<Component>text</Component>);
      expect(element.tagName).toBe(tag);
      expect(ownClasses(element)).toBe(`${root} ::default`);
      expect(element).toHaveClass('bh-typography__body-l-regular');
      expect(element.getAttribute('style')).toBeNull();
      cleanup();

      const colored = hasColored ? `${root} ${root}__colored` : root;
      ['green', 'purple'].forEach((color) => {
        expect(ownClasses(renderIn(<Component>a</Component>, { color }))).toBe(
          `${colored} ::${color}`,
        );
        cleanup();
      });

      const custom = renderIn(<Component>text</Component>, {
        color: customColor,
      });
      expect(ownClasses(custom)).toBe(`${colored} ::custom`);
      expect(messageColor(custom)).toBe(customColor);
    });

    test('passes className, style, ref, DOM and Typography props', () => {
      const ref = createRef<HTMLSpanElement>();
      const element = renderIn(
        <Component
          ref={ref}
          className="custom"
          id="id"
          title="title"
          variant="body-s-regular"
          component="em"
          style={{ margin: 4 }}
        >
          text
        </Component>,
        { color: customColor },
      );

      expect(ref.current).toBe(element);
      expect(element.tagName).toBe('EM');
      expect(element.className).toMatch(/ custom$/);
      expect(element).toHaveClass('bh-typography__body-s-regular');
      expect(element).toHaveAttribute('id', 'id');
      expect(element).toHaveAttribute('title', 'title');
      expect(element.style.margin).toBe('4px');
      expect(messageColor(element)).toBe(customColor);
    });

    test('a styled() wrapper adds its class, `forwardedAs` picks the element', () => {
      const Wrapped = styled(Component)`
        color: red;
      `;
      const element = renderIn(<Wrapped forwardedAs="u">text</Wrapped>);

      expect(element.tagName).toBe('U');
      expect(element).toHaveClass(root);
      expect(element.className).toMatch(/\S+ \S+$/);
      expect(element).not.toHaveAttribute('as');
      expect(getComputedStyle(element).color).toBe('rgb(255, 0, 0)');
    });
  });

  test('a paragraph has the classes of its variant, margin and wrap', () => {
    const root = `${block}-paragraph`;
    const classesOf = (
      props: Partial<React.ComponentProps<typeof MessageParagraph>>,
      options?: Parameters<typeof renderIn>[1],
    ) => {
      const element = renderIn(
        <MessageParagraph {...props}>text</MessageParagraph>,
        options,
      );
      expect(element.tagName).toBe('P');
      const classes = ownClasses(element);
      const color = messageColor(element);
      cleanup();
      return { classes, color };
    };

    expect(classesOf({}).classes).toBe(`${root} ::default ${root}__margin`);
    expect(classesOf({ wrap: true, disableMargin: true }).classes).toBe(
      `${root} ::default ${root}__wrap`,
    );
    expect(classesOf({ wrap: true }, { color: 'green' }).classes).toBe(
      `${root} ::green ${root}__margin ${root}__wrap`,
    );
    expect(classesOf({}, { color: customColor }).color).toBe(customColor);
    // The colors of a user message don't depend on its color.
    ['default', 'green', customColor].forEach((color) =>
      expect(classesOf({}, { variant: 'user', color })).toEqual({
        classes: `${root} ${root}__user ${root}__margin`,
        color: '',
      }),
    );
  });

  test('inline code has the classes of the variant and the color', () => {
    const root = `${block}-code-inline`;
    const classesOf = (variant: MessageVariant, color: string) => {
      const element = renderIn(
        <MessageInlineCode className="custom">code</MessageInlineCode>,
        { variant, color },
      );
      expect(element.tagName).toBe('CODE');
      const classes = ownClasses(element);
      cleanup();
      return classes;
    };

    expect(classesOf('assistant', 'default')).toBe(`${root} ::default custom`);
    expect(classesOf('assistant', 'green')).toBe(
      `${root} ${root}__colored ::green custom`,
    );
    expect(classesOf('user', 'default')).toBe(
      `${root} ${root}__user ::default custom`,
    );
    expect(classesOf('user', customColor)).toBe(
      `${root} ${root}__user ::custom custom`,
    );
  });

  test('cite, quote and hr are plain elements with their classes', () => {
    const ref = createRef<HTMLHRElement>();
    const root = renderIn(
      <div>
        <MessageCite className="custom">cite</MessageCite>
        <MessageBlockquote
          cite="https://bothub.chat"
          style={{ margin: 4 }}
        >
          quote
        </MessageBlockquote>
        <MessageHr
          ref={ref}
          className="custom"
        />
      </div>,
      { color: 'purple' },
    );
    const [cite, quote, hr] = Array.from(root.children) as HTMLElement[];

    expect(cite.tagName).toBe('CITE');
    expect(ownClasses(cite)).toBe(`${block}-cite ::purple custom`);
    expect(quote.tagName).toBe('BLOCKQUOTE');
    expect(ownClasses(quote)).toBe(
      `${block}-blockquote ${block}-blockquote__colored ::purple`,
    );
    expect(quote).toHaveAttribute('cite', 'https://bothub.chat');
    expect(quote.style.margin).toBe('4px');
    expect(ref.current).toBe(hr);
    expect(ownClasses(hr)).toBe(`${block}-hr ${block}-hr__colored custom`);
    cleanup();

    const Section = styled(MessageBlockquote)``;
    const Line = styled(MessageHr)``;
    const wrapped = renderIn(
      <div>
        <Section forwardedAs="section">quote</Section>
        <Line />
      </div>,
    );
    expect(wrapped.firstElementChild?.tagName).toBe('SECTION');
    expect(wrapped.lastElementChild?.tagName).toBe('HR');
    expect(wrapped.lastElementChild).toHaveClass(`${block}-hr`);
    expect(wrapped.lastElementChild).not.toHaveClass(`${block}-hr__colored`);
  });

  test('a title has the class of its level', () => {
    (['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const).forEach((variant) => {
      const element = renderIn(
        <MessageTitle variant={variant}>title</MessageTitle>,
        { color: variant === 'h1' ? 'green' : 'default' },
      );
      const root = `${block}-title ${block}-title__${variant}`;

      expect(element.tagName).toBe(variant.toUpperCase());
      expect(ownClasses(element)).toBe(
        variant === 'h1'
          ? `${root} ${block}-title__colored ::green`
          : `${root} ::default`,
      );
      cleanup();
    });
  });

  test('a list passes its variant to the items, `start` to the counter', () => {
    const root = renderIn(
      <div>
        <MessageList>
          <MessageListItem className="task-list-item">dot</MessageListItem>
        </MessageList>
        <MessageList
          variant="number"
          start={3}
        >
          <MessageListItem
            id="number"
            style={{ margin: 4 }}
          >
            number
          </MessageListItem>
        </MessageList>
      </div>,
    );
    const [dots, numbers] = Array.from(root.children) as HTMLElement[];
    const item = `${block}-list-item`;

    expect(dots.tagName).toBe('UL');
    expect(dots.className).toBe(`${block}-list`);
    expect(dots.getAttribute('style')).toBeNull();
    expect(ownClasses(dots.firstElementChild)).toBe(
      `${item} ${item}__dot ::default task-list-item`,
    );
    expect(numbers.tagName).toBe('OL');
    expect(numbers).toHaveAttribute('start', '3');
    expect(numbers.style.counterSet).toBe('item 2');
    const number = numbers.firstElementChild as HTMLElement;
    expect(number.tagName).toBe('LI');
    expect(ownClasses(number)).toBe(`${item} ${item}__number ::default`);
    expect(number).toHaveAttribute('id', 'number');
    expect(number.style.margin).toBe('4px');
    cleanup();

    // The color of a message wins over the one of a user message.
    expect(
      ownClasses(
        renderIn(<MessageListItem>dot</MessageListItem>, {
          variant: 'user',
          color: 'green',
        }),
      ),
    ).toBe(
      `${item} ${item}__user ${item}__dot ${item}__colored ${item}__dot-colored ::green`,
    );
  });

  test('a table and its cells have the classes the module styles', () => {
    const cell = `${block}-table-cell`;
    const table = (
      <MessageTable>
        <MessageTableHead>
          <MessageTableRow>
            <MessageTableCell
              head
              className="custom"
              style={{ textAlign: 'right' }}
            >
              head
            </MessageTableCell>
          </MessageTableRow>
        </MessageTableHead>
        <MessageTableBody>
          <MessageTableRow>
            <MessageTableCell>cell</MessageTableCell>
          </MessageTableRow>
        </MessageTableBody>
      </MessageTable>
    );
    const root = renderIn(table);
    const element = root.firstElementChild as HTMLTableElement;

    expect(root.className).toBe(`${block}-table`);
    expect(element.className).toBe(`${block}-table__content`);
    expect(element.tHead).toHaveClass(`${block}-table__head`);
    expect(element.tBodies[0]).toHaveClass(`${block}-table__body`);
    expect(element.rows[0]).toHaveClass(`${block}-table__row`);
    const [head, body] = [element.rows[0].cells[0], element.rows[1].cells[0]];
    expect(head.tagName).toBe('TH');
    expect(head.className).toBe(`${cell} ${cell}__head custom`);
    expect(head.style.textAlign).toBe('right');
    expect(body.className).toBe(cell);
    expect(ownClasses(head.firstElementChild)).toBe(
      `${cell}__text ${cell}__text-default ${cell}__text-head`,
    );
    expect(ownClasses(body.firstElementChild)).toBe(
      `${cell}__text ${cell}__text-default`,
    );
    cleanup();

    // A color without a class of its own: the other way round when light.
    (
      [
        ['dark', 'custom'],
        ['light', 'custom-light'],
      ] as const
    ).forEach(([mode, name]) => {
      const text = renderIn(table, { color: customColor, mode }).querySelector(
        'td > span',
      ) as HTMLElement;
      expect(ownClasses(text)).toBe(`${cell}__text ${cell}__text-${name}`);
      expect(messageColor(text)).toBe(customColor);
      cleanup();
    });
  });

  test('the color, the weight and the margin win over Typography', () => {
    const root = renderIn(
      <div>
        <MessageBold>bold</MessageBold>
        <MessageLink>link</MessageLink>
        <MessageParagraph>paragraph</MessageParagraph>
        <MessageParagraph disableMargin>paragraph</MessageParagraph>
      </div>,
    );
    const [bold, link, paragraph, bare] = Array.from(root.children).map(
      (element) => getComputedStyle(element),
    );

    expect(bold.fontWeight).toBe('700');
    expect(link.textDecoration).toBe('underline');
    expect(paragraph.lineHeight).toBe('1.6');
    expect(paragraph.marginTop).not.toBe('0px');
    expect(bare.marginTop).toBe('0px');
  });

  test('the parts are selectors of the classes the components render', () => {
    const parts = {
      [`${block}-bold`]: MessageBoldStyled,
      [`${block}-italic`]: MessageItalicStyled,
      [`${block}-strike`]: MessageStrikeStyled,
      [`${block}-link`]: MessageLinkStyled,
      [`${block}-cite`]: MessageCiteStyled,
      [`${block}-hr`]: MessageHrStyled,
      [`${block}-blockquote`]: MessageBlockquoteStyled,
      [`${block}-pre`]: MessagePre,
      [`${block}-paragraph`]: MessageParagraphStyled,
      [`${block}-title`]: MessageTitleStyled,
      [`${block}-code-inline`]: MessageInlineCodeStyled,
      [`${block}-list`]: MessageListStyled,
      [`${block}-list-item`]: MessageListItemStyled,
      [`${block}-table`]: MessageTableStyled,
      [`${block}-table__content`]: MessageTableContent,
      [`${block}-table__head`]: MessageTableHead,
      [`${block}-table__body`]: MessageTableBody,
      [`${block}-table__row`]: MessageTableRow,
      [`${block}-table-cell`]: MessageTableCellStyled,
      [`${block}-table-cell__head`]: MessageTableHeadCell,
      [`${block}-table-cell__text`]: MessageTableCellText,
    };

    Object.entries(parts).forEach(([className, Part]) =>
      expect(
        css`
          ${Part} {
            color: red;
          }
        `.join(''),
      ).toContain(`.${className} {`),
    );
  });

  test('the parts render the classes of the components', () => {
    const root = renderIn(
      <div>
        <MessageBoldStyled $messageColor="green">bold</MessageBoldStyled>
        <MessageLinkStyled
          $messageColor={customColor}
          component="a"
          style={{ margin: 4 }}
        >
          link
        </MessageLinkStyled>
        <MessageParagraphStyled
          $variant="user"
          $color="default"
          $wrap
          $disableMargin
        >
          text
        </MessageParagraphStyled>
        <MessageListStyled $start={4}>
          <MessageListItemStyled
            $variant="number"
            $messageColor="default"
          >
            item
          </MessageListItemStyled>
        </MessageListStyled>
        <table>
          <tbody>
            <tr>
              <MessageTableHeadCell>
                <MessageTableCellText
                  $head
                  $messageColor="green"
                >
                  head
                </MessageTableCellText>
              </MessageTableHeadCell>
            </tr>
          </tbody>
        </table>
        <MessageTitleStyled
          as="h2"
          $variant="h2"
          $messageVariant="assistant"
          $messageColor="default"
        >
          title
        </MessageTitleStyled>
      </div>,
    );
    const [bold, link, paragraph, list, table, title] = Array.from(
      root.children,
    ) as HTMLElement[];

    expect(bold).toHaveClass(
      `${block}-bold`,
      `${block}__selection-green`,
      'bh-typography',
    );
    expect(link).toHaveClass(`${block}-link__colored`);
    expect(link.style.margin).toBe('4px');
    expect(messageColor(link)).toBe(customColor);
    expect(paragraph).toHaveClass(
      `${block}-paragraph__user`,
      `${block}-paragraph__wrap`,
    );
    expect(list).toHaveClass(`${block}-list`);
    expect(list.style.counterSet).toBe('item 3');
    expect(list.firstElementChild?.tagName).toBe('LI');
    expect(list.firstElementChild).toHaveClass(`${block}-list-item__number`);
    const head = table.querySelector('th');
    expect(head).toHaveClass(
      `${block}-table-cell`,
      `${block}-table-cell__head`,
    );
    expect(head?.firstElementChild).toHaveClass(
      `${block}-table-cell__text-head`,
      `${block}-table-cell__text-green`,
    );
    expect(title.tagName).toBe('H2');
    expect(title).toHaveClass(`${block}-title__h2`);
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(
          <TestProvider globalStyle={{ scale: 'main' }}>
            <MessageProvider
              variant="assistant"
              color={customColor}
              typing={false}
            >
              <MessageParagraph>
                <MessageBold>b</MessageBold>
                <MessageItalic>i</MessageItalic>
                <MessageStrike>s</MessageStrike>
                <MessageLink>a</MessageLink>
                <MessageCite>c</MessageCite>
                <MessageInlineCode>c</MessageInlineCode>
              </MessageParagraph>
              <MessageHr />
              <MessageBlockquote>q</MessageBlockquote>
              <MessageTitle variant="h1">t</MessageTitle>
              <MessageList>
                <MessageListItem>i</MessageListItem>
              </MessageList>
              <MessageTable>
                <tbody>
                  <tr>
                    <MessageTableCell>cell</MessageTableCell>
                  </tr>
                </tbody>
              </MessageTable>
            </MessageProvider>
          </TestProvider>,
        ),
      );

      expect(html).toContain(`${block}-table-cell`);
      expect(html).not.toContain('sc-');
      expect(sheet.getStyleTags()).not.toMatch(
        /::selection|line-through|counter-reset|border-spacing/,
      );
    } finally {
      sheet.seal();
    }
  });
});
