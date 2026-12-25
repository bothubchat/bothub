import React, { useLayoutEffect, useRef, useState } from 'react';
import { createGlobalStyle, css, styled } from 'styled-components';
import { DownloadLineIcon, GlobeLineIcon, SparkleLineIcon } from '@/ui/icons';
import {
  MessageBlockquote,
  MessageBlockquoteStyled,
  MessageBold,
  MessageBoldStyled,
  MessageCite,
  MessageCiteStyled,
  MessageHr,
  MessageHrStyled,
  MessageImage,
  MessageImageBottomArrowButton,
  MessageImageButton,
  MessageImageButtonContent,
  MessageImageButtons,
  MessageImageButtonsContent,
  MessageImageButtonsStyled,
  MessageImageButtonStyled,
  MessageImageButtonZoneWrapper,
  MessageImageGrid,
  MessageImageLeftArrowButton,
  MessageImageNative,
  MessageImageRightArrowButton,
  MessageImageSkeleton,
  MessageImageStyled,
  MessageImageTopArrowButton,
  MessageInlineCode,
  MessageInlineCodeStyled,
  MessageItalic,
  MessageItalicStyled,
  MessageLink,
  MessageLinkStyled,
  // The markdown list, `MessageList` of the package root is the feed.
  MessageListItem,
  MessageListItemStyled,
  MessageListStyled,
  MessageMarkdown,
  MessageMultilineCode,
  MessageMultilineCodeBody,
  MessageMultilineCodeFooter,
  MessageMultilineCodeHead,
  MessageMultilineCodeLanguage,
  MessageMultilineCodeStyled,
  MessageParagraph,
  MessageParagraphStyled,
  MessagePre,
  MessageProvider,
  MessageReasoningBlock,
  MessageSearchResults,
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
  type MessageComponentsProps,
  type MessageTitleVariant,
  type MessageVariant,
} from '@/ui/components/message';
import { MessageList } from '@/ui/components/message/components/list';
import { Tooltip } from '@/ui/components/tooltip';
import { Typography } from '@/ui/components/typography';
import { ThemeProvider } from '@/ui/theme';

// The markdown of a message in every variant and color, the components it is
// made of, the reasoning block and the search results: the visual regression
// check of their migration to SCSS modules (see docs/scss-modules.md), with
// the overrides the apps write. `data-vr-state` forces the interactive states
// in the screenshots.

const Page = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
  width: 100%;
  box-sizing: border-box;
`;

const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 12px;
`;

const Label = styled.code`
  color: #888;
  font-size: 11px;
`;

const Column = styled.div<{ $width: number }>`
  width: ${({ $width }) => $width}px;
  max-width: 100%;
`;

const Bubble = styled.div<{ $user: boolean }>`
  ${({ $user }) =>
    $user &&
    css`
      padding: 10px 14px;
      background: #3b5bdb;
    `}
`;

// The height of the reasoning block is animated from JS: without its
// transition a frame doesn't depend on the moment.
const NoReasoningTransition = createGlobalStyle`
  [style*='--reasoning-block-animation-duration'] {
    transition-duration: 0s !important;
  }
`;

const colors = ['default', 'green', 'purple', '#E91E63'];
const variants: MessageVariant[] = ['assistant', 'user'];
const titles: MessageTitleVariant[] = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'];

const image =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300'%3E%3Crect width='400' height='300' fill='%233b5bdb'/%3E%3Ccircle cx='200' cy='150' r='90' fill='%23ffd43b'/%3E%3C/svg%3E";

const components: MessageComponentsProps = {
  code: { copyLabel: 'Копировать код' },
  document: { copyLabel: 'Копировать' },
  image: { width: 200, height: 150 },
};

const In: React.FC<
  React.PropsWithChildren<{
    variant?: MessageVariant;
    color?: string;
    typing?: boolean;
  }>
> = ({
  variant = 'assistant',
  color = 'default',
  typing = false,
  children,
}) => (
  <MessageProvider
    variant={variant}
    color={color}
    typing={typing}
  >
    {children}
  </MessageProvider>
);

const lines = (...text: string[]) => text.join('\n');

const CODE = lines(
  "import { readFile } from 'node:fs/promises';",
  '',
  'export async function sum(path: string): Promise<number> {',
  "  const text = await readFile(path, 'utf8'); // a comment long enough to scroll the block sideways in a column",
  '  return text.length + 42;',
  '}',
);

const MARKDOWN = lines(
  '# Заголовок H1',
  '## Заголовок H2 с **жирным**, *курсивом*, ~~зачёркнутым~~, `кодом` и [ссылкой](https://bothub.chat)',
  '### H3',
  '#### H4',
  '##### H5',
  '###### H6',
  '',
  'Абзац: **жирный**, *курсив*, ~~зачёркнутый~~, `код`, [ссылка](https://bothub.chat), <cite>цитата</cite> и формула $a^2 + b^2 = c^2$.',
  'Вторая строка того же абзаца.',
  '',
  '$$',
  '\\int_0^1 x^2 dx = \\frac{1}{3}',
  '$$',
  '',
  '> Цитата с *курсивом*',
  '>',
  '> - пункт в цитате',
  '',
  '---',
  '',
  '- пункт',
  '  - вложенный пункт',
  '  1. вложенный номер',
  '- второй пункт',
  '',
  '  абзац второго пункта',
  '',
  '9. девятый',
  '10. десятый',
  '',
  'Со скобкой:',
  '',
  '1) первый',
  '2) второй',
  '',
  '- [x] задача',
  '- [ ] ещё одна',
  '',
  '| Слева | Центр | Справа |',
  '|:--|:-:|--:|',
  '| a **b** | *c* ~~d~~ | `d` [e](https://bothub.chat) |',
  '| f | g | h |',
  '',
  '```ts',
  CODE,
  '```',
  '',
  '```',
  'plain text',
  '```',
  '',
  '```doc',
  '# Документ',
  '',
  'Абзац **документа**.',
  '',
  '- пункт документа',
  '- второй пункт',
  '```',
  '',
  `![Картинка](${image})`,
  '',
  'Сноска[^1].',
  '',
  '[^1]: Текст сноски.',
);

/** Every markdown element in a message of the variant in every color. */
export const Elements: React.FC<{ variant: MessageVariant }> = ({
  variant,
}) => (
  <Page>
    {colors.map((color) => (
      <div key={color}>
        <Label>
          {variant} {color}
        </Label>
        <Bubble $user={variant === 'user'}>
          <In
            variant={variant}
            color={color}
          >
            <MessageMarkdown
              forceMarkdown
              components={components}
            >
              {MARKDOWN}
            </MessageMarkdown>
          </In>
        </Bubble>
      </div>
    ))}
  </Page>
);

/** What a message starts and ends with: the margins of its edges. */
export const EdgeMatrix: React.FC = () => (
  <Page>
    {[
      'Только абзац',
      '# Заголовок\n\n## Заголовок',
      '- пункт\n- пункт',
      '> цитата',
      '```ts\nconst a = 1;\n```',
      '```ts\nconst a = 1;\n```\n\nТекст\n\n```ts\nconst b = 2;\n```',
      '| a | b |\n|---|---|\n| c | d |',
      '| только шапка |\n|---|',
      '---',
      '**жирный** в начале и `код` в конце `код`',
      '$$\nx^2\n$$',
    ].map((markdown) => (
      <div
        key={markdown}
        style={{ outline: '1px dashed #555' }}
      >
        <In>
          <MessageMarkdown>{markdown}</MessageMarkdown>
        </In>
      </div>
    ))}
    <div style={{ outline: '1px dashed #555' }}>
      <In variant="user">
        <MessageMarkdown>{'Текст пользователя\n**как есть**'}</MessageMarkdown>
      </In>
    </div>
  </Page>
);

const cursorCases: Record<string, string> = {
  paragraph: 'Текст',
  title: '## Заголовок',
  quote: '> Цитата',
  list: '- пункт\n- пункт',
  nested: '1. пункт\n   - вложенный',
  table: '| a | b |\n|---|---|\n| c | d |',
  code: 'Код:\n\n```ts\nconst a = 1;\n```',
  'typed code': 'Код:\n\n```ts\nconst a = 1;\nconst b',
  math: '$$\nx^2\n$$',
};

const componentsCursor: Record<string, React.ReactNode> = {
  paragraph: <MessageParagraph>MessageParagraph</MessageParagraph>,
  bold: <MessageBold>MessageBold</MessageBold>,
};

/** The typing cursor after every element that can end an answer. */
export const CursorMatrix: React.FC = () => (
  <Page>
    {['default', 'green'].map((color) => (
      <Row key={color}>
        {Object.entries(cursorCases).map(([name, markdown]) => (
          <Column
            key={name}
            $width={220}
          >
            <Label>
              {color} {name}
            </Label>
            <In
              color={color}
              typing
            >
              <MessageMarkdown>{markdown}</MessageMarkdown>
            </In>
          </Column>
        ))}
        {/* `componentsOverride` renders the message components. */}
        {['Текст', '# Заголовок', '**жирный**', '```ts\nconst a = 1;\n```'].map(
          (markdown) => (
            <Column
              key={markdown}
              $width={220}
            >
              <Label>{color} override</Label>
              <In
                color={color}
                typing
              >
                <MessageMarkdown
                  componentsOverride={{
                    p: ({ children }) => (
                      <MessageParagraph wrap>{children}</MessageParagraph>
                    ),
                    strong: ({ children }) => (
                      <MessageBold>{children}</MessageBold>
                    ),
                    h1: ({ children }) => (
                      <MessageTitle variant="h1">{children}</MessageTitle>
                    ),
                    pre: ({ children }) => <MessagePre>{children}</MessagePre>,
                  }}
                >
                  {markdown}
                </MessageMarkdown>
              </In>
            </Column>
          ),
        )}
        <Column $width={220}>
          <Label>{color} disableTyping</Label>
          <In
            color={color}
            typing
          >
            <MessageMarkdown disableTyping>Текст</MessageMarkdown>
          </In>
        </Column>
      </Row>
    ))}
    <Row>{Object.values(componentsCursor)}</Row>
  </Page>
);

/** Every message component by itself, in every variant and color. */
export const ComponentsMatrix: React.FC = () => (
  <Page>
    {variants.map((variant) =>
      colors.map((color) => (
        <div key={`${variant}-${color}`}>
          <Label>
            {variant} {color}
          </Label>
          <Bubble $user={variant === 'user'}>
            <In
              variant={variant}
              color={color}
            >
              <MessageParagraph>MessageParagraph</MessageParagraph>
              <MessageParagraph disableMargin>disableMargin</MessageParagraph>
              <MessageParagraph wrap>{'wrap\nwrap'}</MessageParagraph>
              <MessageParagraph
                wrap
                disableMargin
                variant="body-s-regular"
              >
                {'body-s-regular\nwrap'}
              </MessageParagraph>
              <Row>
                <MessageBold>MessageBold</MessageBold>
                <MessageBold
                  component="strong"
                  variant="body-s-regular"
                >
                  strong
                </MessageBold>
                <MessageItalic>MessageItalic</MessageItalic>
                <MessageItalic
                  component="em"
                  variant="body-s-regular"
                >
                  em
                </MessageItalic>
                <MessageStrike>MessageStrike</MessageStrike>
                <MessageLink href="https://bothub.chat">
                  MessageLink
                </MessageLink>
                <MessageCite>MessageCite</MessageCite>
                <MessageInlineCode>MessageInlineCode</MessageInlineCode>
              </Row>
              <MessageBlockquote>MessageBlockquote</MessageBlockquote>
              <MessageHr />
              {titles.map((title) => (
                <MessageTitle
                  key={title}
                  variant={title}
                >
                  MessageTitle {title}
                </MessageTitle>
              ))}
              <MessageList>
                <MessageListItem>dot</MessageListItem>
                <MessageListItem>
                  dot
                  <MessageList variant="number">
                    <MessageListItem>number</MessageListItem>
                    <MessageListItem>number</MessageListItem>
                  </MessageList>
                </MessageListItem>
                <MessageListItem className="task-list-item">
                  <input
                    type="checkbox"
                    readOnly
                  />
                  task
                </MessageListItem>
              </MessageList>
              <MessageList
                variant="number"
                start={5}
              >
                <MessageListItem>
                  five
                  <MessageList
                    variant="number"
                    start={1}
                  >
                    <MessageListItem>one</MessageListItem>
                  </MessageList>
                </MessageListItem>
                <MessageListItem>six</MessageListItem>
              </MessageList>
              <MessageTable>
                <MessageTableHead>
                  <MessageTableRow>
                    <MessageTableCell head>head</MessageTableCell>
                    <MessageTableCell
                      head
                      style={{ textAlign: 'right' }}
                    >
                      right
                    </MessageTableCell>
                  </MessageTableRow>
                </MessageTableHead>
                <MessageTableBody>
                  <MessageTableRow>
                    <MessageTableCell>cell</MessageTableCell>
                    <MessageTableCell>cell</MessageTableCell>
                  </MessageTableRow>
                  <MessageTableRow>
                    <MessageTableCell>cell</MessageTableCell>
                    <MessageTableCell>cell</MessageTableCell>
                  </MessageTableRow>
                </MessageTableBody>
              </MessageTable>
              <MessageTable>
                <MessageTableBody>
                  <MessageTableRow>
                    <MessageTableCell>no head</MessageTableCell>
                  </MessageTableRow>
                </MessageTableBody>
              </MessageTable>
              <MessagePre>MessagePre</MessagePre>
            </In>
          </Bubble>
        </div>
      )),
    )}
  </Page>
);

/** The exported styled parts, as an app may use them directly. */
export const PartsMatrix: React.FC = () => (
  <Page>
    {['default', 'green', 'purple', '#E91E63'].map((color) => (
      <div key={color}>
        <Label>{color}</Label>
        <MessageParagraphStyled
          $variant="assistant"
          $color={color}
          $wrap
          $disableMargin={false}
          variant="body-l-regular"
          component="p"
        >
          MessageParagraphStyled
        </MessageParagraphStyled>
        <Row>
          <MessageBoldStyled $messageColor={color}>bold</MessageBoldStyled>
          <MessageItalicStyled $messageColor={color}>
            italic
          </MessageItalicStyled>
          <MessageStrikeStyled $messageColor={color}>
            strike
          </MessageStrikeStyled>
          <MessageLinkStyled $messageColor={color}>link</MessageLinkStyled>
          <MessageCiteStyled $messageColor={color}>cite</MessageCiteStyled>
          <MessageInlineCodeStyled
            $messageVariant="assistant"
            $messageColor={color}
          >
            code
          </MessageInlineCodeStyled>
          <MessageInlineCodeStyled
            $messageVariant="user"
            $messageColor={color}
          >
            code
          </MessageInlineCodeStyled>
        </Row>
        <MessageBlockquoteStyled $messageColor={color}>
          quote
        </MessageBlockquoteStyled>
        <MessageHrStyled $messageColor={color} />
        <MessageTitleStyled
          $variant="h3"
          $messageVariant="assistant"
          $messageColor={color}
        >
          title
        </MessageTitleStyled>
        <MessageListStyled
          as="ol"
          $start={3}
        >
          <MessageListItemStyled
            $variant="number"
            $messageColor={color}
          >
            number
          </MessageListItemStyled>
          <MessageListItemStyled
            $variant="dot"
            $messageColor={color}
            $messageVariant="user"
          >
            dot
          </MessageListItemStyled>
        </MessageListStyled>
        <MessageTableStyled>
          <MessageTableContent>
            <MessageTableHead>
              <MessageTableRow>
                <MessageTableHeadCell>
                  <MessageTableCellText
                    $head
                    $messageColor={color}
                  >
                    head
                  </MessageTableCellText>
                </MessageTableHeadCell>
              </MessageTableRow>
            </MessageTableHead>
            <MessageTableBody>
              <MessageTableRow>
                <MessageTableCellStyled>
                  <MessageTableCellText
                    $head={false}
                    $messageColor={color}
                  >
                    cell
                  </MessageTableCellText>
                </MessageTableCellStyled>
              </MessageTableRow>
            </MessageTableBody>
          </MessageTableContent>
        </MessageTableStyled>
        <MessageMultilineCodeStyled>
          <MessageMultilineCodeHead
            $messageVariant="assistant"
            $messageColor={color}
          >
            <MessageMultilineCodeLanguage
              $messageVariant="assistant"
              $messageColor={color}
            >
              ts
            </MessageMultilineCodeLanguage>
          </MessageMultilineCodeHead>
          <MessageMultilineCodeBody>
            <div>
              <pre>body</pre>
            </div>
          </MessageMultilineCodeBody>
          <MessageMultilineCodeFooter
            $messageVariant="user"
            $messageColor={color}
          >
            footer
          </MessageMultilineCodeFooter>
        </MessageMultilineCodeStyled>
      </div>
    ))}
    <Row>
      <MessageImageStyled>
        <MessageImageNative
          $clickable
          $progress={false}
          $loading={false}
          src={image}
          width={120}
          height={90}
        />
        <MessageImageButtonsStyled style={{ opacity: 1 }}>
          <MessageImageButtonsContent $column={false}>
            <MessageImageButtonStyled>
              <MessageImageButtonContent>
                <DownloadLineIcon size={16} />
              </MessageImageButtonContent>
              <MessageImageButtonZoneWrapper>
                <MessageImageButtonContent>
                  <GlobeLineIcon size={16} />
                </MessageImageButtonContent>
              </MessageImageButtonZoneWrapper>
            </MessageImageButtonStyled>
          </MessageImageButtonsContent>
        </MessageImageButtonsStyled>
      </MessageImageStyled>
      <MessageImageSkeleton
        $width={120}
        $height={90}
      />
    </Row>
  </Page>
);

const copyButton = "button[type='button']";

/** Clicks the matching buttons once: opened reasoning blocks. */
const Clicked: React.FC<React.PropsWithChildren<{ selector: string }>> = ({
  selector,
  children,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    // Well after the effects of the children: a block closes on mount.
    const timeout = setTimeout(() => {
      ref.current
        ?.querySelectorAll<HTMLElement>(selector)
        .forEach((element) => element.click());
    }, 100);
    return () => clearTimeout(timeout);
  }, [selector]);

  return <div ref={ref}>{children}</div>;
};

/** Code blocks, the states of their copy buttons. */
export const CodeMatrix: React.FC = () => (
  <Page>
    {variants.map((variant) =>
      colors.map((color) => (
        <In
          key={`${variant}-${color}`}
          variant={variant}
          color={color}
        >
          <Label>
            {variant} {color}
          </Label>
          <Row>
            <Column $width={300}>
              <MessageMultilineCode
                className="language-ts"
                copyLabel="Копировать код"
              >
                {CODE}
              </MessageMultilineCode>
            </Column>
            <Column
              $width={300}
              data-vr-state="hover"
              data-vr-target={copyButton}
            >
              <MessageMultilineCode className="language-bash">
                npm install
              </MessageMultilineCode>
            </Column>
            <Column
              $width={300}
              data-vr-state="focus-visible"
              data-vr-target={copyButton}
            >
              <MessageMultilineCode>no language</MessageMultilineCode>
            </Column>
            <Column $width={300}>
              <MessageMultilineCode
                className="language-nohighlight"
                onlyCode
              >
                {CODE}
              </MessageMultilineCode>
            </Column>
          </Row>
        </In>
      )),
    )}
  </Page>
);

/** Fills the pending request of an image that stays a skeleton. */
const usePendingFetch = () => {
  useState(() => {
    const originalFetch = window.fetch;
    window.fetch = (input, init) =>
      input === 'pending'
        ? new Promise(() => {})
        : originalFetch.call(window, input, init);
  });
};

const imageButtons = (
  <MessageImageButtons>
    <MessageImageButton>
      <DownloadLineIcon size={16} />
    </MessageImageButton>
    <MessageImageButton>
      <GlobeLineIcon size={16} />
    </MessageImageButton>
    <MessageImageButton disabled>
      <GlobeLineIcon size={16} />
    </MessageImageButton>
  </MessageImageButtons>
);

const imageSelector = 'div:has(> img)';

/** Images: sizes, loading, buttons, the grid of variants. */
export const ImageMatrix: React.FC = () => {
  usePendingFetch();

  return (
    <Page>
      {variants.map((variant) => (
        <In
          key={variant}
          variant={variant}
        >
          <Row>
            <MessageImage src={image} />
            <MessageImage
              src={image}
              width={240}
              height={180}
              clickable
              buttons={imageButtons}
            />
            <MessageImage
              src={image}
              width={240}
              height={180}
              clickable
              progress
              buttons={imageButtons}
            />
            <MessageImage
              src="pending"
              fetchImage
              width={240}
              height={180}
            />
            <MessageImage
              src="pending"
              fetchImage
              progress
            />
          </Row>
          <Row
            data-vr-state="hover"
            data-vr-target={imageSelector}
          >
            <MessageImage
              src={image}
              width={240}
              height={180}
              buttons={imageButtons}
            />
            <MessageImage
              src={image}
              width={150}
              height={200}
              buttons={imageButtons}
            />
            <MessageImage
              src={image}
              width={240}
              height={180}
              buttons={
                <MessageImageButtons>
                  <MessageImageLeftArrowButton />
                  <MessageImageRightArrowButton />
                  <MessageImageTopArrowButton />
                  <MessageImageBottomArrowButton />
                </MessageImageButtons>
              }
            />
          </Row>
          <Row
            data-vr-state="hover"
            data-vr-target={`button, ${imageSelector}`}
          >
            <MessageImage
              src={image}
              width={240}
              height={180}
              buttons={imageButtons}
            />
          </Row>
          <Row
            data-vr-state="focus-visible hover active"
            data-vr-target={`button, ${imageSelector}`}
          >
            <MessageImage
              src={image}
              width={240}
              height={180}
              className="custom"
              buttons={imageButtons}
            />
          </Row>
          <MessageImageGrid>
            {[200, 300, 400].map((size) => (
              <MessageImage
                key={size}
                src={image}
                width={size}
                height={300}
                buttons={imageButtons}
              />
            ))}
            <MessageImage
              src="pending"
              fetchImage
              width={300}
              height={225}
            />
            <MessageImage
              src={image}
              disableSkeleton
            />
          </MessageImageGrid>
          <Column $width={420}>
            <MessageImageGrid>
              <MessageImage src={image} />
              <MessageImage src={image} />
            </MessageImageGrid>
          </Column>
        </In>
      ))}
    </Page>
  );
};

const REASONING = lines(
  '**Думаю над задачей**',
  '',
  'Нужно *сравнить* варианты, `код` и [ссылку](https://bothub.chat).',
  '',
  '# Заголовок',
  '## Заголовок',
  '### Заголовок',
  '#### Заголовок',
  '',
  '- пункт',
  '- **пункт**',
  '',
  '1. номер',
  '',
  '> цитата ~~зачёркнуто~~',
  '',
  '| a | b |',
  '|---|---|',
  '| c | d |',
  '',
  '```ts',
  'const a = 1;',
  '```',
);

const chipText = (text: string) => (
  <>
    <SparkleLineIcon size={14} />
    <Typography variant="body-l-regular">{text}</Typography>
  </>
);

/** The reasoning block: open, closed, in progress, the states of its button. */
export const ReasoningMatrix: React.FC = () => (
  <Page>
    <NoReasoningTransition />
    <In>
      <MessageReasoningBlock
        content={REASONING}
        buttonText={chipText('Закрыт')}
      />
      <MessageReasoningBlock
        content=""
        buttonText={chipText('Пустой')}
      />
      <MessageReasoningBlock
        content={REASONING}
        buttonText="Строка"
        fullWidth
      />
      {['hover', 'focus-visible', 'hover focus-visible'].map((state) => (
        <div
          key={state}
          data-vr-state={state}
          data-vr-target="button"
        >
          <Row>
            <MessageReasoningBlock
              content={REASONING}
              buttonText={chipText(state)}
            />
            <MessageReasoningBlock
              content=""
              buttonText={chipText(`${state} disabled`)}
            />
          </Row>
        </div>
      ))}
      <Clicked selector="button:not([type])">
        <Row>
          <Column $width={400}>
            <MessageReasoningBlock
              content={REASONING}
              buttonText={chipText('Открыт')}
            />
          </Column>
          <Column $width={400}>
            <MessageReasoningBlock
              content={REASONING}
              buttonText={chipText('Во всю ширину')}
              fullWidth
            />
          </Column>
        </Row>
      </Clicked>
      <MessageReasoningBlock
        content={REASONING}
        buttonText={chipText('Размышляет')}
        isReasoning
      />
    </In>
    <In
      color="green"
      typing
    >
      <MessageReasoningBlock
        content={REASONING}
        buttonText={chipText('Размышляет, зелёный')}
        isReasoning
        fullWidth
      />
    </In>
  </Page>
);

const results = [
  {
    url: 'https://bothub.chat/a.pdf',
    name: 'bothub.chat',
    title: 'Короткий результат',
    date: '2026-01-01',
    content: 'Текст с **жирным**, `кодом` и [ссылкой](https://bothub.chat)',
  },
  {
    url: 'https://bothub.chat/b',
    name: 'a-very-long-name-of-a-site-that-does-not-fit-the-row.example.com',
    title: 'Длинный результат, который не помещается в свою высоту',
    date: '2026-01-01',
    content: REASONING,
  },
];

/** Search results, by themselves and in a reasoning block. */
export const SearchResultsMatrix: React.FC = () => (
  <Page>
    <NoReasoningTransition />
    <In>
      <MessageSearchResults
        results={results}
        regexFilterDownloadHandler={/\.pdf$/}
        downloadText="Скачать"
        pendingMessage={false}
      />
      <Column
        $width={420}
        data-vr-state="hover"
        data-vr-target="ul > li"
      >
        <MessageSearchResults
          results={results}
          regexFilterDownloadHandler={/\.pdf$/}
          pendingMessage
        />
      </Column>
      <Column
        $width={420}
        data-vr-state="hover"
        data-vr-target="ul > li"
      >
        <MessageReasoningBlock
          isReasoning
          content={
            <MessageSearchResults
              results={results}
              pendingMessage={false}
            />
          }
          buttonText={chipText('Результаты поиска')}
        />
      </Column>
      <MessageReasoningBlock
        isReasoning
        content={
          <MessageSearchResults
            results={results}
            pendingMessage={false}
          />
        }
        buttonText={chipText('Результаты поиска')}
      />
    </In>
  </Page>
);

// The overrides of the apps.

// client: the file view of a project (agents/ui/project-panel).
const CodeGrid = styled.div`
  --code-line: 20px;
  --code-pad: 10px;
  position: relative;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  width: max-content;
  min-width: 100%;
  background: #0d1220;

  &&
    ${MessageMultilineCodeStyled},
    &&
    ${MessageMultilineCodeBody},
    &&
    [data-codeblock] {
    margin: 0;
    border: none;
    border-radius: 0;
    background: none;
  }

  && pre {
    margin: 0;
  }

  && code,
  && code span {
    font-size: 12.5px !important;
    line-height: var(--code-line);
  }

  && code {
    padding: var(--code-pad) 16px var(--code-pad) 12px;
    overflow: visible;
  }
`;

// client: attachments of an agent message.
const AttachmentsBlock = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  max-width: 100%;

  ${MessageImageGrid} {
    width: 50%;
  }
`;

const PreviewSkeleton = styled.div`
  width: 300px;
  max-width: 100%;
  background: #888;
  aspect-ratio: 4 / 3;
  border-radius: 12px;

  ${MessageImageGrid} & {
    width: 100%;
    aspect-ratio: 1;
  }
`;

// client: the content of a message except its images.
const Content = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  width: 260px;

  [data-message-content] > :not(${MessageImageStyled}) {
    max-width: 100%;
  }
`;

// client: a link to a file of the project around inline code.
const LinkButton = styled.button`
  display: inline;
  padding: 0;
  border: none;
  background: none;
  font: inherit;

  & code {
    display: inline;
    color: inherit;
  }
`;

// client: its own scale of the text of a message.
const MessageText = styled.div`
  display: contents;
  --bothub-scale: 1.25;
`;

// nextjs-client: the title of an essay card, three classes.
const EssayCardTitle = styled.h2`
  &&& {
    font-size: 32px;
    line-height: 42px;
  }
`;

const essayComponents = {
  h1: ({ children }: React.PropsWithChildren) => (
    <EssayCardTitle className="bh-md-title">{children}</EssayCardTitle>
  ),
};

// `bh-md-details` and `bh-md-summary`: markdown shows raw HTML as text, only
// a component of an app can render them.
const detailsComponents = {
  hr: () => (
    <details
      open
      className="bh-md-details"
    >
      <summary className="bh-md-summary">Подробности</summary>
      Текст
    </details>
  ),
};

const OwnParagraph = styled(MessageParagraph)`
  color: #e91e63;
  margin: 4px;
`;
const OwnLink = styled(MessageLink)`
  color: #12b886;
  text-decoration: none;
`;
const OwnBold = styled(MessageBold)`
  color: #12b886;
  font-weight: 500;
`;
const OwnCode = styled(MessageInlineCode)`
  background: none;
`;
const OwnQuote = styled(MessageBlockquote)`
  opacity: 1;
  border-color: #12b886;
`;
const OwnImage = styled(MessageImage)`
  border-radius: 0;
`;
const OwnGrid = styled(MessageImageGrid)`
  gap: 2px;
`;
const OwnButton = styled(MessageImageButton)`
  margin: 10px;
`;
const OwnButtons = styled(MessageImageButtons)`
  padding: 20px;
`;

export const OverridesMatrix: React.FC = () => (
  <Page>
    <In>
      <CodeGrid>
        <div>1</div>
        <MessageMultilineCode
          className="language-ts"
          onlyCode
        >
          {CODE}
        </MessageMultilineCode>
      </CodeGrid>
      <AttachmentsBlock>
        <MessageImageGrid>
          <MessageImage src={image} />
          <PreviewSkeleton />
        </MessageImageGrid>
        <PreviewSkeleton />
      </AttachmentsBlock>
      <Content>
        <div data-message-content>
          <MessageImage
            src={image}
            width={400}
            height={300}
          />
          <MessageMarkdown>
            {`https://bothub.chat/${'a'.repeat(80)}`}
          </MessageMarkdown>
        </div>
      </Content>
      <LinkButton type="button">
        <MessageInlineCode>src/index.ts</MessageInlineCode>
      </LinkButton>
      <MessageText>
        <MessageMarkdown components={components}>{MARKDOWN}</MessageMarkdown>
      </MessageText>
      <MessageMarkdown componentsOverride={essayComponents}>
        {'# Заголовок эссе\n\n## Введение\n\nТекст'}
      </MessageMarkdown>
      {variants.map((variant) =>
        colors.map((color) => (
          <In
            key={`${variant}-${color}`}
            variant={variant}
            color={color}
          >
            <MessageMarkdown
              forceMarkdown
              componentsOverride={detailsComponents}
            >
              ---
            </MessageMarkdown>
          </In>
        )),
      )}
      <OwnParagraph>styled(MessageParagraph)</OwnParagraph>
      <OwnLink href="https://bothub.chat">styled(MessageLink)</OwnLink>
      <OwnBold>styled(MessageBold)</OwnBold>
      <OwnCode>styled(MessageInlineCode)</OwnCode>
      <OwnQuote>styled(MessageBlockquote)</OwnQuote>
      <OwnGrid
        data-vr-state="hover"
        data-vr-target={imageSelector}
      >
        <OwnImage
          src={image}
          buttons={
            <OwnButtons>
              <OwnButton>
                <DownloadLineIcon size={16} />
              </OwnButton>
              <Tooltip label="Скачать">
                <MessageImageButton>
                  <DownloadLineIcon size={16} />
                </MessageImageButton>
              </Tooltip>
            </OwnButtons>
          }
        />
      </OwnGrid>
    </In>
  </Page>
);

/** The other mode in a nested ThemeProvider: its colors, not the root's. */
export const NestedTheme: React.FC = () => (
  <Page>
    {(['light', 'dark'] as const).map((mode) => (
      <ThemeProvider
        key={mode}
        mode={mode}
      >
        <div
          style={{
            padding: 16,
            background: mode === 'light' ? '#fff' : '#121825',
          }}
        >
          {['default', 'green', '#E91E63'].map((color) => (
            <In
              key={color}
              color={color}
            >
              <MessageMarkdown components={components}>
                {MARKDOWN}
              </MessageMarkdown>
            </In>
          ))}
          <In>
            <MessageReasoningBlock
              isReasoning
              content={REASONING}
              buttonText={chipText('Размышляет')}
            />
          </In>
        </div>
      </ThemeProvider>
    ))}
  </Page>
);
