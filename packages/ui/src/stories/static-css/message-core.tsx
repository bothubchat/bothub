import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { css, keyframes, styled } from 'styled-components';
import {
  Message,
  MessageAction,
  MessageActionButton,
  MessageActionsReserve,
  MessageAttachments,
  MessageAvatar,
  MessageAvatarWrapper,
  MessageBadgeProgress,
  MessageBlock,
  MessageBlockBottomPanel,
  MessageBlockContent,
  MessageBlockMeta,
  MessageBlockScrollbarWrapper,
  MessageBlockTextArea,
  MessageBlockTransaction,
  MessageBlockWrapper,
  MessageButton,
  MessageButtons,
  MessageButtonsStyled,
  MessageContent,
  MessageCopyAction,
  MessageEditAction,
  MessageImageBottomArrowButton,
  MessageImageLeftArrowButton,
  MessageImageRightArrowButton,
  MessageImageTopArrowButton,
  MessageName,
  MessageProps,
  MessageProvider,
  messageRevealOnHover,
  Messages,
  MessageSender,
  MessagesProps,
  MessagesRef,
  MessagesScrollProvider,
  MessageStyled,
  MessageStyledWithBottomPanel,
  MessageStyledWrapper,
  MessageTag,
  MessageTags,
  MessageTop,
  MessageTransaction,
  MessageVariant,
} from '@/ui/components/message';
import {
  Badge,
  BadgeProgressText,
  BadgeProgressTextBold,
  BadgeText,
} from '@/ui/components/badge';
import {
  ScrollbarContent,
  ScrollbarRef,
  ScrollbarShadow,
} from '@/ui/components/scrollbar';
import { Skeleton } from '@/ui/components/skeleton';
import { Typography } from '@/ui/components/typography';
import { adaptive } from '@/ui/adaptive';
import {
  Gpt4Icon,
  SpeakerLineIcon,
  ThumbDownLineIcon,
  ThumbUpLineIcon,
} from '@/ui/icons';
import { ColorSchemeNames, ThemeProvider, useTheme } from '@/ui/theme';
import { PausedSvgAnimations } from './panels';

// Every state of Message, its actions with the menu and the sheet, the
// versions, the buttons and Messages, their exported styled parts, the
// overrides the apps write with styled() and forced interactive states
// (`data-vr-state`, see scripts/visual/shoot.mjs): the visual regression
// check of their migration to SCSS modules (see docs/scss-modules.md). Only
// the public API is used and the state targets are plain DOM selectors, so
// the same stories run on the styled-components build. The animations of
// react-spring end at once (`Globals` in panels.tsx).
export { PausedSvgAnimations };

/**
 * Mounts a story once the fonts of the page have loaded. The rows of actions
 * and the feed measure their content: which actions fit and where the feed
 * is scrolled to must not depend on when a font arrives.
 */
export const WhenFontsLoaded: React.FC<React.PropsWithChildren> = ({
  children,
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  useEffect(() => {
    let isMounted = true;
    Promise.allSettled([...document.fonts].map((font) => font.load())).then(
      () => {
        if (isMounted) {
          setIsLoaded(true);
        }
      },
    );
    return () => {
      isMounted = false;
    };
  }, []);

  return isLoaded ? children : null;
};

const Page = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 16px;
  width: 100%;
  box-sizing: border-box;
`;

const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 16px;
`;

const Cell = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
  max-width: 560px;
`;

const Label = styled.code`
  color: #888;
  font-size: 11px;
`;

const Case: React.FC<
  React.PropsWithChildren<{ label: string; width?: number; height?: number }>
> = ({ label, width, height, children }) => (
  <Cell style={{ maxWidth: width, minHeight: height }}>
    <Label>{label}</Label>
    {children}
  </Cell>
);

const noop = () => {};
const TIME = new Date(2026, 0, 1, 9, 5).getTime();
const variants: MessageVariant[] = ['user', 'assistant'];

const texts = {
  copyTooltipLabel: 'Copy',
  updateTooltipLabel: 'Regenerate',
  forkTooltipLabel: 'Fork',
  downloadTooltipLabel: 'Download',
  encryptionTooltipLabel: 'Encrypted',
  cacheTokenTooltipLabel: 'Cache',
  copyPlainText: 'Copy without formatting',
  copyTgText: 'Copy for Telegram',
  editText: 'Edit',
  resendText: 'Send again',
  deleteText: 'Delete',
  onReportText: 'Report',
  menuText: 'Actions',
};

const handlers = {
  onCopy: noop,
  onCodeCopy: noop,
  onEdit: noop,
  onDelete: noop,
  onUpdate: noop,
  onReport: noop,
  onFork: noop,
  onDownload: noop,
  onNextVersion: noop,
  onPrevVersion: noop,
};

const rating = (
  <>
    <MessageActionButton
      tooltipLabel="Like"
      aria-pressed
      active
    >
      <ThumbUpLineIcon size={16} />
    </MessageActionButton>
    <MessageActionButton tooltipLabel="Dislike">
      <ThumbDownLineIcon size={16} />
    </MessageActionButton>
    <MessageActionButton
      tooltipLabel="Speak"
      disabled
    >
      <SpeakerLineIcon size={16} />
    </MessageActionButton>
  </>
);

/** A message with everything the apps pass. */
const FullMessage: React.FC<Partial<MessageProps>> = ({
  variant = 'assistant',
  children = 'Three items to review before the contract is signed.',
  ...props
}) => (
  <Message
    id="message"
    variant={variant}
    content="Three items to review before the contract is signed."
    name={variant === 'user' ? 'You' : 'Claude Sonnet'}
    tags={<MessageTag>sonnet</MessageTag>}
    avatar={
      variant === 'user' ? (
        <MessageAvatar />
      ) : (
        <MessageAvatar>
          <Gpt4Icon />
        </MessageAvatar>
      )
    }
    timestamp={TIME}
    transaction={<MessageTransaction>1 820 caps</MessageTransaction>}
    {...texts}
    {...handlers}
    {...props}
  >
    {children}
  </Message>
);

/**
 * Forces a state (`:hover` by default) on the outer element of the message
 * inside: what shows under a bubble on hover shows.
 */
const Hovered: React.FC<React.PropsWithChildren<{ state?: string }>> = ({
  state = 'hover',
  children,
}) => (
  <div
    data-vr-state={state}
    data-vr-target="[data-frame] > div"
  >
    <div data-frame>{children}</div>
  </div>
);

const File = styled.div`
  padding: 10px;
  border: 1px solid #888;
  color: #888;
`;

// Message

const longText =
  'A longer answer that wraps to several lines, so that the width of the column shows: an answer takes the whole column, a bubble at most 82 percent of it and 86 percent on a phone.';

const contentCases: [string, Partial<MessageProps>][] = [
  ['name, tags, avatar, time, cost', {}],
  ['no name', { name: undefined, tags: undefined }],
  ['no avatar', { avatar: undefined }],
  ['bot avatar', { avatar: <MessageAvatar variant="bot" /> }],
  [
    'a node as the name',
    { name: (<File>name node</File>) as unknown as string },
  ],
  ['edited', { edited: true, editedText: 'edited' }],
  ['edited, no time', { edited: true, editedText: 'sending', timestamp: 0 }],
  ['fork selected', { forkSelected: true, disableFork: false }],
  ['attachments', { attachments: <File>contract.pdf</File> }],
  [
    'attachments only',
    { attachments: <File>contract.pdf</File>, children: null },
  ],
  ['after', { after: <Badge>after</Badge> }],
  ['nodes as children', { children: <Badge>a node</Badge> }],
  ['loader', { loader: true }],
  ['typing', { typing: true }],
  ['skeleton', { skeleton: true, avatar: <Skeleton /> }],
  ['hideActions', { hideActions: true }],
  [
    'nothing in the row',
    { hideActions: true, timestamp: undefined, transaction: undefined },
  ],
  [
    'buttons',
    {
      buttons: (
        <MessageButtons>
          <MessageButton>Continue</MessageButton>
          <MessageButton>Retry</MessageButton>
        </MessageButtons>
      ),
    },
  ],
  [
    'long text',
    {
      children: longText,
    },
  ],
  [
    'long name and tags',
    {
      name: 'A rather long name of a model that wraps',
      tags: (
        <MessageTags>
          <MessageTag>first-tag</MessageTag> <MessageTag>second-tag</MessageTag>{' '}
          <MessageTag>third-tag</MessageTag>
        </MessageTags>
      ),
    },
  ],
];

export const MessageMatrix: React.FC<{ variant: MessageVariant }> = ({
  variant,
}) => (
  <Page>
    <Row>
      {contentCases.map(([label, props]) => (
        <Case
          key={label}
          label={label}
        >
          <FullMessage
            variant={variant}
            {...props}
          />
        </Case>
      ))}
    </Row>
  </Page>
);

const colors = [
  'default',
  'green',
  'purple',
  '#b3541e',
  'linear-gradient(90deg, #14532d, #1e3a8a)',
  'not-a-color',
];

export const ColorMatrix: React.FC = () => (
  <Page>
    <Row>
      {variants.flatMap((variant) =>
        colors.map((color) => (
          <Case
            key={`${variant} ${color}`}
            label={`${variant} ${color}`}
          >
            <FullMessage
              variant={variant}
              color={color}
            />
          </Case>
        )),
      )}
    </Row>
  </Page>
);

/** Content wider than the bubble: its scroll with the shadows. */
export const ScrolledMatrix: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    // The last message of each color is scrolled to the middle.
    ref.current
      ?.querySelectorAll<HTMLElement>('[data-scrolled]')
      .forEach((element) => {
        const scroller = element.closest('[data-message-content]')
          ?.parentElement as HTMLElement;
        scroller.scrollLeft = 120;
      });
  }, []);

  return (
    <Page ref={ref}>
      <Row>
        {variants.flatMap((variant) =>
          ['default', 'green', 'purple', '#b3541e'].flatMap((color) =>
            [false, true].map((scrolled) => (
              <Case
                key={`${variant} ${color} ${scrolled}`}
                label={`${variant} ${color}${scrolled ? ', scrolled' : ''}`}
                width={280}
              >
                <FullMessage
                  variant={variant}
                  color={color}
                  hideActions
                >
                  <div
                    data-scrolled={scrolled || undefined}
                    style={{ width: 640, color: '#888' }}
                  >
                    A row of a wide table that does not fit the bubble at all
                  </div>
                </FullMessage>
              </Case>
            )),
          ),
        )}
      </Row>
    </Page>
  );
};

// Actions

const allActions: Partial<MessageProps> = {
  disableFork: false,
  disableDownload: false,
  disableEncryption: false,
  hasCacheTokens: true,
  editOutOfMenu: true,
  actionsAddon: rating,
  version: 2,
  totalVersions: 3,
};

export const ActionsMatrix: React.FC = () => (
  <Page>
    <Row>
      {variants.flatMap((variant) => [
        // What shows on hover shows here: the wrapper of the message is
        // hovered.
        <Case
          key={`${variant} all`}
          label={`${variant}: every action`}
          width={1200}
        >
          <Hovered>
            <FullMessage
              variant={variant}
              {...allActions}
            >
              {longText}
            </FullMessage>
          </Hovered>
        </Case>,
        <Case
          key={`${variant} no modal`}
          label={`${variant}: no menu`}
        >
          <Hovered state="focus-within">
            <FullMessage
              variant={variant}
              disableModal
              forkSelected
              disableFork={false}
            >
              {longText}
            </FullMessage>
          </Hovered>
        </Case>,
        ...[1, 2, 3].map((version) => (
          <Case
            key={`${variant} version ${version}`}
            label={`${variant}: version ${version} of 3`}
          >
            <FullMessage
              variant={variant}
              version={version}
              totalVersions={3}
            />
          </Case>
        )),
        ...[420, 300, 200, 120, 60].map((width) => (
          <Case
            key={`${variant} ${width}`}
            label={`${variant}: ${width}px`}
            width={width}
          >
            <Hovered>
              <FullMessage
                variant={variant}
                {...allActions}
              />
            </Hovered>
          </Case>
        )),
      ])}
    </Row>
  </Page>
);

const actionStates = ['hover', 'focus-visible', 'active', 'hover active'];

const actionTargets = {
  copy: 'button[aria-label="Copy"]',
  'pressed, disabled':
    'button[aria-label="Like"], button[aria-label="Speak"], button[aria-label="Fork"]',
  'menu, download, cache':
    'button[aria-haspopup="menu"], button[aria-label="Download"], button[aria-label="Cache"]',
  versions: 'button:not([aria-label])',
};

export const ActionStatesMatrix: React.FC = () => (
  <Page>
    <Row>
      {actionStates.flatMap((state) =>
        Object.entries(actionTargets).map(([name, target]) => (
          <Case
            key={`${state} ${name}`}
            label={`${name}: ${state}`}
          >
            <div
              data-vr-state={state}
              data-vr-target={target}
            >
              <FullMessage
                {...allActions}
                forkSelected={name !== 'copy'}
                version={name === 'versions' ? 1 : 2}
              />
            </div>
          </Case>
        )),
      )}
      {/* The buttons of the lower row under a bubble */}
      {actionStates.map((state) => (
        <Case
          key={`user ${state}`}
          label={`user, every button: ${state}`}
        >
          <Hovered>
            <div
              data-frame
              data-vr-state={state}
              data-vr-target="button"
            >
              <FullMessage
                variant="user"
                {...allActions}
              >
                {longText}
              </FullMessage>
            </div>
          </Hovered>
        </Case>
      ))}
    </Row>
  </Page>
);

// The menu

/** Opens the menus of the messages inside, as a click does. */
const Opened: React.FC<React.PropsWithChildren> = ({ children }) => {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    // After the layout effects of the messages: which actions fit.
    const frame = requestAnimationFrame(() =>
      ref.current
        ?.querySelectorAll<HTMLElement>('[aria-haspopup="menu"]')
        .forEach((button) => button.click()),
    );
    return () => cancelAnimationFrame(frame);
  }, []);

  return <div ref={ref}>{children}</div>;
};

/** Forces a state on the items of the menus and of the sheet in `body`. */
const OptionStates: React.FC<{ state: string }> = ({ state }) => {
  useLayoutEffect(() => {
    document.body.setAttribute('data-vr-state', state);
    document.body.setAttribute('data-vr-target', '[role="menuitem"]');
    return () => {
      document.body.removeAttribute('data-vr-state');
      document.body.removeAttribute('data-vr-target');
    };
  }, [state]);

  return null;
};

const menuCases: [string, Partial<MessageProps>, number?][] = [
  ['assistant', {}],
  ['user', { variant: 'user' }],
  [
    'assistant, hidden actions first',
    { disableFork: false, actionsAddon: rating, disableEncryption: false },
    170,
  ],
  [
    'user, hidden actions first',
    { ...allActions, variant: 'user', editOutOfMenu: false },
    260,
  ],
  [
    'hidden actions only',
    { disableModal: true, disableFork: false, actionsAddon: rating },
    120,
  ],
];

/** On a phone the menu is a sheet: a story for each, one covers another. */
export const MenuStory: React.FC<{ index: number; state?: string }> = ({
  index,
  state,
}) => {
  const [label, props, width] = menuCases[index];

  return (
    <Page>
      {state && <OptionStates state={state} />}
      <Opened>
        <Case
          label={label}
          width={width}
          height={520}
        >
          <Hovered>
            <FullMessage {...props} />
          </Hovered>
        </Case>
      </Opened>
    </Page>
  );
};

/** The menus of messages at the edges of a feed open the other way. */
export const InvertedMenus: React.FC = () => {
  const scrollbarRef = useRef<ScrollbarRef>({
    element: null,
    setScroll: noop,
  } as ScrollbarRef);

  return (
    <Page>
      <MessagesScrollProvider scrollbarRef={scrollbarRef}>
        <div
          ref={(element) => {
            (scrollbarRef.current as { element: Element | null }).element =
              element;
          }}
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            height: 720,
            border: '1px dashed #888',
          }}
        >
          <Opened>
            <Row style={{ justifyContent: 'space-between' }}>
              <Case
                label="user, at the left edge"
                width={200}
              >
                <Hovered>
                  <FullMessage variant="user" />
                </Hovered>
              </Case>
              <Case
                label="assistant, at the right edge"
                width={170}
              >
                <FullMessage />
              </Case>
            </Row>
          </Opened>
        </div>
      </MessagesScrollProvider>
    </Page>
  );
};

// MessageButtons, MessageAction, MessageCopyAction, MessageBadgeProgress

const Clicked: React.FC<React.PropsWithChildren> = ({ children }) => {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    ref.current?.querySelectorAll('button').forEach((button) => button.click());
  }, []);

  return (
    <Row
      ref={ref}
      style={{ background: '#445' }}
    >
      {children}
    </Row>
  );
};

const manyButtons = Array.from({ length: 9 }, (_, index) => (
  <MessageButton key={index}>{`Button ${index + 1}`}</MessageButton>
));

export const ButtonsMatrix: React.FC = () => (
  <Page>
    <Case label="MessageButtons">
      <MessageButtons>{manyButtons}</MessageButtons>
    </Case>
    <Case
      label="MessageButtons, narrow, another shadow"
      width={240}
    >
      <MessageButtons
        scrollShadows={{ side: 'left', color: '#ff0000', size: 30 }}
        className="custom"
        style={{ marginTop: 20 }}
      >
        <div style={{ flexShrink: 0, width: 600, height: 40 }}>wide</div>
      </MessageButtons>
    </Case>
    <Case
      label="MessageButtons, narrow, the default shadow"
      width={240}
    >
      <MessageButtons>
        <div style={{ flexShrink: 0, width: 600, height: 40 }}>wide</div>
      </MessageButtons>
    </Case>
    <Row>
      <MessageButton>MessageButton</MessageButton>
      <MessageButton disabled>disabled</MessageButton>
      <MessageButton skeleton>skeleton</MessageButton>
      <MessageButton data-vr-state="hover">hover</MessageButton>
      <MessageButton data-vr-state="active">active</MessageButton>
      <MessageButton data-vr-state="focus-visible">focus-visible</MessageButton>
      <MessageButton startIcon={<ThumbUpLineIcon />}>icon</MessageButton>
      <MessageButton component="a">a link</MessageButton>
    </Row>
    <Row style={{ background: '#445' }}>
      <MessageAction>
        <ThumbUpLineIcon />
      </MessageAction>
      <MessageAction data-vr-state="hover">
        <ThumbUpLineIcon />
      </MessageAction>
      <MessageAction disabled>
        <ThumbUpLineIcon />
      </MessageAction>
      <MessageEditAction />
      <MessageEditAction data-vr-state="hover" />
      <MessageCopyAction />
      <MessageCopyAction data-vr-state="hover" />
      <MessageCopyAction data-vr-state="active" />
    </Row>
    <Label>MessageCopyAction after a click</Label>
    <Clicked>
      <MessageCopyAction />
      <MessageCopyAction data-vr-state="hover" />
      <MessageCopyAction className="custom" />
    </Clicked>
    <Row>
      {variants.flatMap((variant) =>
        colors.slice(0, 4).map((color) => (
          <MessageProvider
            key={`${variant} ${color}`}
            variant={variant}
            color={color}
            typing={false}
          >
            <MessageBadgeProgress value={40}>
              <BadgeProgressText>
                <BadgeProgressTextBold>Midjourney</BadgeProgressTextBold> 40%
              </BadgeProgressText>
            </MessageBadgeProgress>
            <MessageBadgeProgress>{`${variant} ${color}`}</MessageBadgeProgress>
          </MessageProvider>
        )),
      )}
    </Row>
  </Page>
);

const ImageBox = styled.div`
  position: relative;
  width: 200px;
  height: 140px;
  background: #446;
`;

export const ImageArrowsMatrix: React.FC = () => (
  <Page>
    <Row>
      {[
        MessageImageLeftArrowButton,
        MessageImageRightArrowButton,
        MessageImageTopArrowButton,
        MessageImageBottomArrowButton,
      ].flatMap((ArrowButton, index) =>
        [undefined, 'hover'].map((state) => (
          <ImageBox key={`${index} ${state}`}>
            <ArrowButton data-vr-state={state} />
          </ImageBox>
        )),
      )}
    </Row>
  </Page>
);

// The exported styled parts, without Message

const Reveal = styled.span`
  color: #888;
  ${messageRevealOnHover}
`;

const PartsOf: React.FC<{ variant?: MessageVariant }> = ({ variant }) => {
  // Only in JS code could a part miss its variant.
  const $variant = variant as MessageVariant;

  return (
    <Case label={`parts: ${variant ?? 'no variant'}`}>
      <MessageStyledWrapper
        $variant={$variant}
        $forkSelected={variant === 'assistant'}
        data-vr-state="hover"
      >
        <MessageStyledWithBottomPanel $variant={$variant}>
          <MessageStyled $variant={$variant}>
            <MessageContent $variant={$variant}>
              <MessageTop $variant={$variant}>
                <MessageSender>
                  {['default', 'green', 'purple', '#ff0000'].map((color) => (
                    <MessageName
                      key={color}
                      $color={color}
                      $variant={$variant}
                    >
                      {color}
                    </MessageName>
                  ))}
                  <MessageTags>
                    <MessageTag>tag</MessageTag>
                  </MessageTags>
                </MessageSender>
              </MessageTop>
              <MessageAvatarWrapper
                $variant={$variant}
                $hasName={variant === 'assistant'}
              >
                <MessageAvatar>
                  <Gpt4Icon />
                </MessageAvatar>
              </MessageAvatarWrapper>
              <MessageAttachments $variant={$variant}>
                <File>file</File>
              </MessageAttachments>
              <MessageBlockWrapper>
                <MessageBlock
                  $variant={$variant}
                  $hexColor="#356"
                  $skeleton={false}
                >
                  <MessageBlockScrollbarWrapper>
                    <MessageBlockContent
                      $variant={$variant}
                      data-message-content
                    >
                      <Typography>content</Typography>
                      <MessageBlockTextArea>text area</MessageBlockTextArea>
                    </MessageBlockContent>
                  </MessageBlockScrollbarWrapper>
                </MessageBlock>
                <MessageBlock
                  $variant={$variant}
                  $hexColor="#653"
                  $skeleton={false}
                />
              </MessageBlockWrapper>
              <MessageBlockBottomPanel $variant={$variant}>
                <MessageActionsReserve
                  $variant={$variant}
                  style={{ flexBasis: 40 }}
                />
                <MessageBlockTransaction $variant={$variant}>
                  <MessageTransaction>12 caps</MessageTransaction>
                </MessageBlockTransaction>
                <Reveal>hidden</Reveal>
                <Reveal data-message-reveal>revealed</Reveal>
                <MessageBlockMeta $variant={$variant}>09:05</MessageBlockMeta>
              </MessageBlockBottomPanel>
            </MessageContent>
          </MessageStyled>
          <MessageButtonsStyled $variant={$variant}>
            <MessageButton>button</MessageButton>
          </MessageButtonsStyled>
        </MessageStyledWithBottomPanel>
      </MessageStyledWrapper>
      <MessageBlockBottomPanel
        $variant={$variant}
        $inFlow
      >
        in flow
      </MessageBlockBottomPanel>
      <MessageBlockBottomPanel $variant={$variant} />
    </Case>
  );
};

export const PartsMatrix: React.FC = () => (
  <Page>
    <PartsOf variant="user" />
    <PartsOf variant="assistant" />
    <PartsOf />
    <Row>
      <MessageAvatar />
      <MessageAvatar variant="bot" />
      <MessageAvatar size={60} />
      <MessageAvatar>
        <Gpt4Icon />
      </MessageAvatar>
      <MessageAvatar>
        <Skeleton />
      </MessageAvatar>
    </Row>
  </Page>
);

// Messages

const feed = Array.from({ length: 4 }, (_, index) => (
  <React.Fragment key={index}>
    <FullMessage variant="user" />
    <FullMessage />
  </React.Fragment>
));

/**
 * A feed scrolled to a side of its content: the button to the bottom shows
 * at the top and hides at the bottom.
 */
const ScrolledFeed: React.FC<
  Omit<MessagesProps, 'startRef'> & {
    component?: React.ElementType;
    side?: 'top' | 'bottom';
  }
> = ({
  component: Component = Messages,
  side = 'top',
  children = feed,
  ...props
}) => {
  const ref = useRef<MessagesRef>(null);
  useLayoutEffect(() => {
    // Two frames later: once the rows of actions have measured themselves.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        const element = ref.current?.element;
        if (element) {
          element.scrollTop = side === 'top' ? 0 : element.scrollHeight;
        }
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [side]);

  return (
    <Component
      ref={ref}
      {...props}
    >
      {children}
    </Component>
  );
};

const FeedBox = styled.div`
  display: flex;
  width: 100%;
  height: 420px;
  border: 1px dashed #888;
`;

export const MessagesMatrix: React.FC = () => (
  <Page>
    <Label>at the bottom, scrollButton hidden</Label>
    <FeedBox>
      <ScrolledFeed
        side="bottom"
        scrollButton
      />
    </FeedBox>
    <Label>scrolled up, scrollButton shown, fullWidth, shadows</Label>
    <FeedBox>
      <ScrolledFeed
        scrollButton
        fullWidth
        scrollShadows={{
          bottom: <ScrollbarShadow side="bottom" />,
          color: '#446688',
        }}
      />
    </FeedBox>
    <Label>the scroll button under the pointer</Label>
    <FeedBox
      data-vr-state="hover"
      data-vr-target='[data-test="scroll-button"]'
    >
      <ScrolledFeed scrollButton />
    </FeedBox>
    <Label>one message</Label>
    <FeedBox>
      <Messages scrollButton>
        <FullMessage />
      </Messages>
    </FeedBox>
  </Page>
);

// The overrides of the apps, as they are written there

// client: widgets/message/ui/styled.tsx
const ClientMessages = styled(Messages)`
  width: 100%;
  height: 100%;
  overflow: hidden;
  > :first-child {
    scrollbar-gutter: stable both-edges;
    padding-bottom: 180px;
    ${adaptive({
      variant: 'dashboard',
      mobile: css`
        padding-bottom: 140px;
      `,
    })}
  }
  [data-test='scroll-button'] {
    bottom: 120px;
  }
  .message-sending {
    opacity: 0.7;
  }
  [data-message-content] > :not(.image) {
    max-width: 100%;
  }
  * {
    overflow-anchor: none;
  }
`;

const ClientAssistantMessage = styled(Message)`
  pointer-events: none;
`;

// client: features/agents/ui/styled.ts
const neutralChip = css`
  background: ${({ theme }) => theme.tokens.surfaceSecondary};
  box-shadow: inset 0 0 0 1px ${({ theme }) => theme.tokens.borderSecondary};
  ${BadgeText} {
    color: ${({ theme }) => theme.tokens.textDefault};
  }
`;

const ClientModelTag = styled(MessageTag)`
  ${neutralChip}
`;

const ClientKindTag = styled(MessageTag)`
  ${neutralChip}
  box-shadow: inset 0 0 0 1px #0a84ff;
  &:not(:first-child) {
    margin-left: 4px;
  }
  ${BadgeText} {
    color: ${({ theme }) => theme.colors.accent.primary};
  }
`;

const ClientFeedRow = styled.div`
  display: flex;
  flex-direction: column;
  [data-message-reveal] {
    opacity: 1;
  }
  ${MessageAvatar} div:has(> [data-square-avatar]) {
    border-radius: 0;
    background: none;
  }
`;

// nextjs-client: documentizer, preview-message, widgets/message
const DocumentizerMessage = styled(Message).attrs({
  variant: 'assistant',
  name: 'ChatGPT',
  avatar: <Gpt4Icon />,
  tags: <MessageTag>o1-mini</MessageTag>,
  hideActions: true,
})`
  white-space: pre-wrap;
  transform: translateY(24px);
  z-index: 1;
`;

const slideUp = keyframes`
  0% {
    transform: translateY(100%);
    opacity: 0;
  }
  100% {
    transform: translateY(0);
    opacity: 1;
  }
`;

const PreviewMessage = styled(Message)<{ $index: number }>`
  user-select: none;
  pointer-events: none;
  max-width: none;
  transform: translateY(100%);
  opacity: 0;
  animation: ${slideUp} 0.6s ease-in-out forwards
    ${({ $index }) => $index * 0.6}s;
`;

const NextMessages = styled(Messages)`
  scroll-behavior: auto;
  overflow-y: auto;
  overflow-x: clip;
  height: 100%;
  display: flex;
  flex-direction: column;
  row-gap: 18px;
  > ${ScrollbarContent} {
    padding: 12px 24px 84px 24px;
  }
`;

const DocumentizerMessages = styled(Messages).attrs(({ theme }) => ({
  scrollShadows: {
    size: 90,
    bottom: (
      <ScrollbarShadow
        side="bottom"
        color={theme.colors.grayScale.gray7}
      />
    ),
  },
}))`
  overflow-y: auto;
  overflow-x: clip;
  flex: 1;
  display: flex;
  flex-direction: column;
  row-gap: 18px;
  > ${ScrollbarContent} {
    padding: 12px 24px 84px 24px;
  }
`;

const FeedbackButton = styled(MessageButton)<{ $active?: boolean }>`
  ${({ $active, theme }) =>
    $active &&
    `
    border-color: ${theme.colors.accent.primary};
    svg path {
      stroke: ${theme.colors.accent.primary};
    }
  `}
`;

const SelectorProbe = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  ${MessageAvatar} {
    outline: 2px solid #ff8800;
  }
  ${MessageButton} {
    outline: 2px solid #00aa66;
  }
  ${MessageTransaction} {
    letter-spacing: 2px;
  }
  ${MessageTag} {
    border-radius: 0;
  }
`;

export const OverridesMatrix: React.FC = () => (
  <Page>
    <Row>
      <Case label="client: AssitantMessage, tags, a square avatar">
        <ClientFeedRow>
          <ClientAssistantMessage
            variant="user"
            className="message-sending"
            timestamp={TIME}
          >
            A message on its way
          </ClientAssistantMessage>
          <FullMessage
            avatar={<span data-square-avatar>AI</span>}
            tags={
              <MessageTags>
                <ClientModelTag>model</ClientModelTag>
                <ClientKindTag>Report</ClientKindTag>
              </MessageTags>
            }
          />
        </ClientFeedRow>
      </Case>
      <Case label="nextjs-client: the documentizer message">
        <DocumentizerMessage>Text of an answer</DocumentizerMessage>
      </Case>
      <Case label="nextjs-client: PreviewMessage">
        <PreviewMessage
          $index={0}
          variant="user"
          hideActions
        >
          A preview
        </PreviewMessage>
      </Case>
      <Case label="nextjs-client: MessageFeedbackButton">
        <Row>
          <FeedbackButton $active>
            <ThumbUpLineIcon />
          </FeedbackButton>
          <FeedbackButton>
            <ThumbDownLineIcon />
          </FeedbackButton>
        </Row>
      </Case>
      <Case label="selectors of the parts">
        <SelectorProbe>
          <FullMessage
            buttons={
              <MessageButtons>
                <MessageButton>Continue</MessageButton>
              </MessageButtons>
            }
          />
        </SelectorProbe>
      </Case>
    </Row>
    <Label>client: Messages</Label>
    <FeedBox>
      <ScrolledFeed
        component={ClientMessages}
        scrollButton
      />
    </FeedBox>
    <Label>nextjs-client: Messages</Label>
    <FeedBox>
      <ScrolledFeed
        component={NextMessages}
        scrollButton
      />
    </FeedBox>
    <Label>nextjs-client: DocumentizerChatMessages</Label>
    <FeedBox>
      <ScrolledFeed component={DocumentizerMessages} />
    </FeedBox>
  </Page>
);

// Themes

const ThemedMessages: React.FC = () => {
  const theme = useTheme();

  return (
    <Row style={{ background: theme.colors.base.black }}>
      {variants.map((variant) => (
        <Case
          key={variant}
          label={`${theme.scheme} ${theme.mode} ${variant}`}
        >
          <Hovered>
            <FullMessage
              variant={variant}
              {...allActions}
              forkSelected
            />
          </Hovered>
        </Case>
      ))}
    </Row>
  );
};

const schemes: ColorSchemeNames[] = ['standard', 'strawberry', 'iris', 'lake'];

/** Nested providers of other schemes and a custom theme. */
export const ThemesMatrix: React.FC = () => {
  const theme = useTheme();

  return (
    <Page>
      {schemes.flatMap((scheme) =>
        (['dark', 'light'] as const).map((mode) => (
          <ThemeProvider
            key={`${scheme} ${mode}`}
            scheme={scheme}
            mode={mode}
          >
            <ThemedMessages />
          </ThemeProvider>
        )),
      )}
      <ThemeProvider
        scheme="custom"
        customTheme={{
          ...theme,
          scheme: 'custom',
          colors: {
            ...theme.colors,
            custom: {
              ...theme.colors.custom,
              icon: '#ff8800',
              message: {
                user: { background: '#0f9d58', text: '#ffff00' },
                assistant: { text: '#ff00ff' },
              },
            },
          },
        }}
      >
        <ThemedMessages />
      </ThemeProvider>
    </Page>
  );
};

/** The menu (on a phone the sheet in `body`) under a nested theme. */
export const NestedThemeMenu: React.FC = () => {
  const { mode } = useTheme();

  return (
    <ThemeProvider mode={mode === 'dark' ? 'light' : 'dark'}>
      <MenuStory index={0} />
    </ThemeProvider>
  );
};
