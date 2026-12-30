import React, { useEffect, useRef } from 'react';
import {
  DndContext,
  PointerSensor,
  UniqueIdentifier,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { Globals } from '@react-spring/web';
import { Button } from '@/ui/components/button';
import { Checkbox } from '@/ui/components/checkbox';
import { FooterMobile } from '@/ui/components/footer';
import { Logo } from '@/ui/components/logo';
import {
  Sidebar,
  SidebarChat,
  SidebarDropdownItem,
  SidebarGroup,
  SidebarLangDropdown,
  SidebarLangDropdownItem,
  SidebarListActions,
  SidebarListChats,
  SidebarMenu,
  SidebarMenuItem,
  SidebarProvider,
  SidebarToggleButton,
  SidebarUser,
  SidebarUserInfoAvatar,
  SidebarUserSkeleton,
} from '@/ui/components/sidebar';
import { TextField } from '@/ui/components/text-field';
import { TariffPlan } from '@/ui/components/types';
import { Typography } from '@/ui/components/typography';
import {
  ChatsIcon,
  EditIcon,
  Gpt35Icon,
  ManageChatIcon,
  PresetsBigIcon,
  TariffIcon,
  TrashIcon,
} from '@/ui/icons';
import { Theme, ThemeProvider, useTheme } from '@/ui/theme';
import { part } from '@/ui/utils/part';
import {
  DeleteButton,
  GroupsList,
  LangList,
  LogoutButton,
  SidebarButtons,
  UpdateTariffButton,
} from '../slots';
import { Page, Row, scaledPx } from './page';
import styles from './sidebar.module.scss';

// Sidebar and all its parts (the chat rows, the groups, the lists, the menu,
// the lang dropdown, the actions of a row, the user info, the buttons) open
// and collapsed, in every state and with everything that opens open, the
// overrides apps write and a nested theme. The 900 and 375 px frames show
// the drawer and the phone layout.

// The open animations of react-spring end at once, so that the screenshots
// of two builds show the same frame. Only the stories of this matrix load
// this module.
Globals.assign({ skipAnimation: true });

const noop = () => {};

const Label = part('code')({ className: styles.label });

const Frame = part('div')<{ $width?: number; $height?: number }>(
  ({ $width, $height }) => ({
    className: styles.frame,
    style: {
      width: $width && scaledPx($width),
      height: $height && scaledPx($height),
    },
  }),
);

// The containing block of the fixed parts inside: a transform makes an
// element the containing block of its fixed descendants.
const Stage = part(Frame)({ className: styles.stage });

// As wide as the rows of a sidebar.
const Column = part('div')<{ $collapsed?: boolean }>(({ $collapsed }) => ({
  className: `${styles.column} ${$collapsed ? styles['column-collapsed'] : ''}`,
}));

/**
 * Opens what is inside once it has mounted: clicks the elements that match
 * `click` and then sends `mouseover` (React's onMouseEnter) to `mouseOver`.
 * Selectors of tags and attributes: the same in both builds.
 */
const Opened: React.FC<
  React.PropsWithChildren<{ click?: string; mouseOver?: string }>
> = ({ click, mouseOver, children }) => {
  const ref = useRef<HTMLDivElement>(null);
  const done = useRef(false);

  useEffect(() => {
    const root = ref.current;
    if (done.current || !root) {
      return;
    }
    done.current = true;
    if (click) {
      root.querySelectorAll<HTMLElement>(click).forEach((element) => {
        element.click();
      });
    }
    // After the clicks have rendered what they open.
    const timeout = setTimeout(() => {
      if (mouseOver) {
        root.querySelectorAll(mouseOver).forEach((element) => {
          element.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
        });
      }
    }, 50);
    return () => clearTimeout(timeout);
  }, [click, mouseOver]);

  return (
    <div
      ref={ref}
      style={{ display: 'contents' }}
    >
      {children}
    </div>
  );
};

/**
 * The parts of a sidebar without the Sidebar around: its context and, when
 * collapsed, the attribute of its box.
 */
const InSidebar: React.FC<
  React.PropsWithChildren<{ open?: boolean; edit?: boolean }>
> = ({ open = true, edit = false, children }) => (
  <SidebarProvider
    isOpen={open}
    isEdit={edit}
    scrollbarElement={null}
    setIsEdit={noop}
    setIsOpen={noop}
  >
    <div
      style={{ display: 'contents' }}
      data-sidebar-collapsed={open ? undefined : ''}
    >
      {children}
    </div>
  </SidebarProvider>
);

/**
 * Drags the first draggable inside over the droppable `over` and holds it
 * there.
 */
const DraggedOver: React.FC<
  React.PropsWithChildren<{ over: UniqueIdentifier }>
> = ({ over, children }) => {
  const ref = useRef<HTMLDivElement>(null);
  const sensors = useSensors(useSensor(PointerSensor));

  useEffect(() => {
    const timeout = setTimeout(() => {
      const handle = ref.current?.querySelector(
        '[aria-roledescription="draggable"]',
      );
      const rect = handle?.getBoundingClientRect();
      handle?.dispatchEvent(
        new PointerEvent('pointerdown', {
          bubbles: true,
          isPrimary: true,
          button: 0,
          clientX: rect?.left,
          clientY: rect?.top,
        }),
      );
    }, 50);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <DndContext
      sensors={sensors}
      autoScroll={false}
      collisionDetection={() => [{ id: over }]}
    >
      <div
        ref={ref}
        style={{ display: 'contents' }}
      >
        {children}
      </div>
    </DndContext>
  );
};

const avatarSrc = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#e91e63"/><circle cx="20" cy="20" r="10" fill="#ffc107"/></svg>',
)}`;

const longName =
  'Очень длинное название чата, которое не помещается в строку сайдбара целиком';

const Actions: React.FC<{ state?: string }> = ({ state }) => (
  <SidebarListActions>
    <SidebarDropdownItem icon={<EditIcon />}>Переименовать</SidebarDropdownItem>
    <SidebarDropdownItem
      icon={<ManageChatIcon />}
      data-vr-state={state}
    >
      Управлять
    </SidebarDropdownItem>
    <SidebarDropdownItem icon={<TrashIcon />}>Удалить</SidebarDropdownItem>
    <SidebarDropdownItem>Без иконки</SidebarDropdownItem>
  </SidebarListActions>
);

const LangDropdown: React.FC<{ state?: string }> = ({ state }) => (
  <SidebarLangDropdown
    lang="ru"
    data-vr-state={state}
    data-vr-target={state && 'button'}
  >
    <LangList>
      <SidebarLangDropdownItem>ru</SidebarLangDropdownItem>
      <SidebarLangDropdownItem data-vr-state="hover">
        en
      </SidebarLangDropdownItem>
      <SidebarLangDropdownItem>es</SidebarLangDropdownItem>
    </LangList>
  </SidebarLangDropdown>
);

const Menu: React.FC = () => (
  <SidebarMenu>
    <SidebarMenuItem
      active
      icon={<ChatsIcon />}
    >
      Чаты
    </SidebarMenuItem>
    <SidebarMenuItem
      icon={<PresetsBigIcon />}
      data-vr-state="hover"
    >
      Пресеты
    </SidebarMenuItem>
    <SidebarMenuItem
      as="a"
      href="#tariff"
      icon={<TariffIcon />}
    >
      Тариф
    </SidebarMenuItem>
  </SidebarMenu>
);

const User: React.FC<{ tariffPlan?: TariffPlan; alwaysOpen?: boolean }> = ({
  tariffPlan = 'FREE',
  alwaysOpen,
}) => (
  <SidebarUser
    avatar={
      <SidebarUserInfoAvatar
        src={avatarSrc}
        alt="Артём"
        tariffPlan={tariffPlan}
      />
    }
    name="Артём"
    caps="9 012 000 000 CAPS"
    updateTariff={<UpdateTariffButton tariff="ELITE" />}
    logout={<LogoutButton />}
    alwaysOpen={alwaysOpen}
  />
);

const Rows: React.FC<{ count: number }> = ({ count }) => (
  <>
    {Array.from({ length: count }, (_, index) => (
      <SidebarChat
        key={index}
        id={`chat-${index}`}
        name={index % 3 ? `Чат ${index}` : `${longName} ${index}`}
        icon={index % 4 ? <Gpt35Icon /> : undefined}
        active={index === 1}
        actions={<Actions />}
        data-vr-state={index === 2 ? 'hover' : undefined}
      />
    ))}
  </>
);

type FullSidebarProps = Partial<React.ComponentProps<typeof Sidebar>> & {
  rows?: number;
};

const FullSidebar: React.FC<FullSidebarProps> = ({ rows = 4, ...props }) => (
  <Sidebar
    isOpenOnTablet
    logo={<Logo />}
    lang={<LangDropdown />}
    menu={<Menu />}
    toggle={<SidebarToggleButton expandAriaLabel="toggle" />}
    buttons={<SidebarButtons createChatLabel="Новый чат" />}
    search={
      <TextField
        placeholder="Поиск"
        type="search"
      />
    }
    deleteButton={<DeleteButton>Удалить</DeleteButton>}
    banner={<Frame $height={40} />}
    user={<User />}
    aria-label="Сайдбар"
    {...props}
  >
    <GroupsList>
      <SidebarGroup
        id="group-open"
        name="Открытая группа"
        open
        actions={<Actions />}
      >
        <SidebarChat
          id="chat-in-group"
          name="Чат в группе"
          icon={<Gpt35Icon />}
        />
      </SidebarGroup>
      <SidebarGroup
        id="group-closed"
        name={longName}
        color="#4caf50"
        actions={<Actions />}
      />
      <SidebarListChats>
        <Rows count={rows} />
      </SidebarListChats>
    </GroupsList>
  </Sidebar>
);

/** The whole sidebar: open, collapsed, hidden and closed on a tablet. */
export const SidebarMatrix: React.FC = () => (
  <Page>
    <Row>
      <Frame $height={800}>
        <FullSidebar open />
      </Frame>
      <Frame $height={800}>
        <FullSidebar open={false} />
      </Frame>
      <Frame $height={800}>
        <FullSidebar
          open
          isHide
          isOpenOnTablet={false}
        />
      </Frame>
      <Frame $height={800}>
        <FullSidebar
          open
          isOpenOnTablet={false}
        />
      </Frame>
    </Row>
    <Row>
      <Frame $height={320}>
        {/* Every optional part empty */}
        <Sidebar
          open
          isOpenOnTablet
        />
      </Frame>
      <Frame $height={320}>
        <Sidebar
          open={false}
          isOpenOnTablet
        />
      </Frame>
    </Row>
  </Page>
);

/** More rows than fit: the scrollbar of the body, its shadows and padding. */
export const SidebarScrollMatrix: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // The scrolling elements in the middle: both shadows are visible.
    const timeout = setTimeout(() => {
      ref.current
        ?.querySelectorAll('[aria-label="Сайдбар"] *')
        .forEach((element) => {
          if (
            element.scrollHeight > element.clientHeight + 100 &&
            getComputedStyle(element).overflowY === 'auto'
          ) {
            element.scrollTop = 120;
          }
        });
    }, 100);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <Page ref={ref}>
      <Row>
        <Frame $height={800}>
          <FullSidebar
            open
            rows={30}
            user={undefined}
            banner={undefined}
          />
        </Frame>
        <Frame $height={800}>
          <FullSidebar
            open={false}
            rows={30}
          />
        </Frame>
      </Row>
    </Page>
  );
};

const ChatStates: React.FC = () => (
  <>
    <SidebarChat
      id="plain"
      name="Обычный"
    />
    <SidebarChat
      id="hover"
      name="Наведённый"
      icon={<Gpt35Icon />}
      data-vr-state="hover"
    />
    <SidebarChat
      id="active"
      name="Выбранный"
      icon={<Gpt35Icon />}
      active
    />
    <SidebarChat
      id="active-hover"
      name="Выбранный, наведённый"
      icon={<Gpt35Icon />}
      active
      data-vr-state="hover"
    />
    <SidebarChat
      id="focus"
      name="В фокусе"
      icon={<Gpt35Icon />}
      tabIndex={0}
      data-vr-state="focus focus-visible"
    />
    <SidebarChat
      id="long"
      name={longName}
      icon={<Gpt35Icon />}
      actions={<Actions />}
      checkbox={<Checkbox checked />}
    />
    <SidebarChat
      id="actions"
      name="С действиями"
      icon={<Gpt35Icon />}
      actions={
        <>
          <Actions />
          <Button variant="text">
            <EditIcon />
          </Button>
        </>
      }
      checkbox={<Checkbox />}
    />
    <SidebarChat
      id="tag"
      name="С меткой"
      icon={<Gpt35Icon fill="#e91e63" />}
      actions={<Typography variant="body-s-medium">метка</Typography>}
      style={{ outline: '1px solid #4caf50' }}
    />
    <SidebarChat
      id="queue-empty"
      name="Очередь без прогресса"
      icon={<Gpt35Icon />}
      promtQueue
    />
    <SidebarChat
      id="queue-zero"
      name="Очередь 0 из 0"
      icon={<Gpt35Icon />}
      promtQueue
      progress={{ value: 0, max: 0 }}
    />
    <SidebarChat
      id="queue"
      name="Очередь 3 из 8"
      icon={<Gpt35Icon />}
      promtQueue
      progress={{ value: 3, max: 8 }}
      progressAriaLabel="Прогресс"
      actions={<Actions />}
    />
    <SidebarChat
      id="queue-done"
      name="Очередь готова"
      icon={<Gpt35Icon />}
      promtQueue
      progress={{ value: 8, max: 8 }}
    />
    <SidebarChat
      id="skeleton"
      name=""
      skeleton
    />
  </>
);

/** Every state of a chat row in the open and the collapsed sidebar. */
export const ChatRowsMatrix: React.FC = () => (
  <Page>
    <Row>
      {[false, true].map((edit) =>
        [true, false].map((open) => (
          <Frame key={`${edit}-${open}`}>
            <InSidebar
              open={open}
              edit={edit}
            >
              <Column $collapsed={!open}>
                <SidebarListChats>
                  <ChatStates />
                </SidebarListChats>
              </Column>
            </InSidebar>
          </Frame>
        )),
      )}
    </Row>
  </Page>
);

const GroupStates: React.FC = () => (
  <>
    <SidebarGroup
      id="closed"
      name="Закрытая"
    />
    <SidebarGroup
      id="active"
      name="Выбранная"
      active
      open={false}
    />
    <SidebarGroup
      id="open"
      name="Открытая"
      color="#e91e63"
      open
      actions={<Actions />}
      checkbox={<Checkbox />}
    >
      <SidebarChat
        id="open-1"
        name="Чат в группе"
        icon={<Gpt35Icon />}
        active
      />
      <SidebarChat
        id="open-2"
        name={longName}
        icon={<Gpt35Icon />}
      />
    </SidebarGroup>
    <SidebarGroup
      id="long"
      name={longName}
      open={false}
      actions={<Actions />}
      checkbox={<Checkbox checked />}
    />
    <SidebarGroup
      id="loading"
      name="Загружается"
      loading
      open={false}
    />
    <SidebarGroup skeleton />
    <SidebarGroup skeleton>
      <SidebarChat
        id=""
        name=""
        skeleton
      />
      <SidebarChat
        id=""
        name=""
        skeleton
      />
    </SidebarGroup>
  </>
);

/** Every state of a group in the open and the collapsed sidebar. */
export const GroupsMatrix: React.FC = () => (
  <Page>
    <Row>
      {[false, true].map((edit) =>
        [true, false].map((open) => (
          <Frame
            key={`${edit}-${open}`}
            // The heads of the first and the second group.
            data-vr-state={edit ? undefined : 'hover'}
            data-vr-target='[id="closed"] > div, [id="active"] > div'
          >
            <InSidebar
              open={open}
              edit={edit}
            >
              <Column $collapsed={!open}>
                <GroupsList>
                  <GroupStates />
                </GroupsList>
              </Column>
            </InSidebar>
          </Frame>
        )),
      )}
    </Row>
  </Page>
);

/** A chat dragged over a group and over the list of chats. */
export const DragMatrix: React.FC = () => (
  <Page>
    <Row>
      {[true, false].map((open) =>
        ['target', 'list'].map((over) => (
          <DraggedOver
            key={`${open}-${over}`}
            over={over}
          >
            <InSidebar
              open={open}
              edit
            >
              <Column $collapsed={!open}>
                <SidebarGroup
                  id="target"
                  name="Группа"
                  open
                >
                  <SidebarChat
                    id="in-target"
                    name="Чат в группе"
                    icon={<Gpt35Icon />}
                  />
                </SidebarGroup>
                <SidebarListChats id="list">
                  <SidebarChat
                    id="dragged"
                    name="Чат в списке"
                    icon={<Gpt35Icon />}
                  />
                </SidebarListChats>
              </Column>
            </InSidebar>
          </DraggedOver>
        )),
      )}
    </Row>
  </Page>
);

/**
 * The menu: a popup of the open sidebar, a column with tooltips in the
 * collapsed one.
 */
export const MenuMatrix: React.FC = () => (
  <Page>
    <Row>
      <Frame $height={700}>
        <Opened click='[aria-label="Сайдбар"] ul, [aria-label="Сайдбар"] div:nth-child(3) > button[type="button"]'>
          <FullSidebar open />
        </Opened>
      </Frame>
      {[true, false].map((open) => (
        <Stage
          key={String(open)}
          $width={280}
          $height={360}
        >
          <Opened click="button">
            <InSidebar open={open}>
              <Menu />
            </InSidebar>
          </Opened>
        </Stage>
      ))}
      {/* The tooltips of the items, the first one hovered */}
      <Stage
        $width={280}
        $height={360}
      >
        <Opened
          click="button"
          mouseOver="ul, ul > :first-child"
        >
          <InSidebar open={false}>
            <Menu />
          </InSidebar>
        </Opened>
      </Stage>
      <Stage
        $width={280}
        $height={360}
      >
        <Opened
          click="button"
          mouseOver="ul > :last-child"
        >
          <InSidebar open={false}>
            <Menu />
          </InSidebar>
        </Opened>
      </Stage>
    </Row>
  </Page>
);

/** The lang dropdown closed, hovered and open. */
export const LangDropdownMatrix: React.FC = () => (
  <Page>
    <Row>
      <Label>closed, hover</Label>
      <LangDropdown />
      <LangDropdown state="hover" />
    </Row>
    <Row>
      <Label>open</Label>
      <Frame
        $width={200}
        $height={180}
      >
        <Opened click="button">
          <LangDropdown />
        </Opened>
      </Frame>
    </Row>
  </Page>
);

/** The menu of the actions of a row, open: one at a time closes the others. */
export const ActionsMatrix: React.FC = () => (
  <Page>
    <Row>
      <Label>closed</Label>
      <Actions />
    </Row>
    <Frame
      $width={300}
      $height={240}
    >
      <Opened click="button">
        <InSidebar>
          <SidebarChat
            id="chat"
            name="Чат"
            actions={<Actions state="hover" />}
          />
        </InSidebar>
      </Opened>
    </Frame>
  </Page>
);

const tariffPlans: (TariffPlan | undefined)[] = [
  undefined,
  'FREE',
  'BASIC',
  'PREMIUM',
  'DELUXE',
  'ELITE',
];

const RouterLink: React.FC<React.ComponentProps<'a'> & { to?: string }> = ({
  to,
  children,
  ...props
}) => (
  <a
    {...props}
    href={to}
  >
    {children}
  </a>
);

/** The user info, its skeleton and its avatar. */
export const UserInfoMatrix: React.FC = () => (
  <Page>
    <Row>
      {[true, false].map((open) => (
        <InSidebar
          key={String(open)}
          open={open}
        >
          <Frame $width={open ? 330 : 60}>
            <User />
          </Frame>
          <Frame $width={open ? 330 : 60}>
            <SidebarUserSkeleton />
          </Frame>
          <Frame $width={open ? 330 : 60}>
            <SidebarUser
              avatar={<SidebarUserInfoAvatar />}
              linkAs={RouterLink}
              to="#user"
              name={longName}
              caps="12 CAPS"
            />
          </Frame>
        </InSidebar>
      ))}
      <InSidebar open={false}>
        <Frame $width={330}>
          <User
            alwaysOpen
            tariffPlan="ELITE"
          />
        </Frame>
      </InSidebar>
    </Row>
    <Row>
      <Label>avatar</Label>
      {tariffPlans.map((tariffPlan) => (
        <React.Fragment key={String(tariffPlan)}>
          <SidebarUserInfoAvatar tariffPlan={tariffPlan} />
          <SidebarUserInfoAvatar
            tariffPlan={tariffPlan}
            src={avatarSrc}
            size={64}
          />
        </React.Fragment>
      ))}
    </Row>
    <Row>
      <Label>FooterMobile</Label>
      <Stage $width={360}>
        <FooterMobile
          src={avatarSrc}
          tariffPlan="PREMIUM"
          activeButton="chats"
          onMenuClick={noop}
          onChatsClick={noop}
          onAddChatClick={noop}
          onSettingsClick={noop}
          onUserClick={noop}
        />
      </Stage>
    </Row>
  </Page>
);

const states = [undefined, 'hover', 'active', 'hover active', 'focus-visible'];

/** The toggle button in every state, in the open and the collapsed sidebar. */
export const ButtonsMatrix: React.FC = () => (
  <Page>
    {[true, false].map((open) => (
      <Row key={String(open)}>
        <Label>toggle {open ? 'open' : 'collapsed'}</Label>
        <InSidebar open={open}>
          {states.map((state) => (
            <SidebarToggleButton
              key={String(state)}
              data-vr-state={state}
            />
          ))}
          <SidebarToggleButton disabled />
        </InSidebar>
      </Row>
    ))}
  </Page>
);

const Item: React.FC = () => <Frame $height={24}>item</Frame>;

// The chats list of nextjs-client: SidebarChat without a Sidebar around.
const ChatsListStyled = part('div')({ className: styles['chats-list-styled'] });

const OverriddenSidebar = part(Sidebar)({
  className: styles['overridden-sidebar'],
});

const OverriddenChat = part(SidebarChat)({
  className: styles['overridden-chat'],
});

const OverriddenAvatar = part(SidebarUserInfoAvatar)({
  className: styles['overridden-avatar'],
});

const OverriddenToggleButton = part(SidebarToggleButton)({
  className: styles['overridden-toggle-button'],
});

const OverriddenLangItem = part(SidebarLangDropdownItem)({
  className: styles['overridden-lang-item'],
});

const OverriddenActionItem = part(SidebarDropdownItem)({
  className: styles['overridden-action-item'],
});

const OverriddenListActions = part(SidebarListActions)({
  className: styles['overridden-list-actions'],
});

const OverriddenLangDropdown = part(SidebarLangDropdown)({
  className: styles['overridden-lang-dropdown'],
});

const OverriddenMenuItem = part(SidebarMenuItem)({
  className: styles['overridden-menu-item'],
});

/** The overrides apps write and selectors of the parts. */
export const OverridesMatrix: React.FC = () => (
  <Page>
    <Row>
      <Frame $width={300}>
        <ChatsListStyled>
          <SidebarChat
            id="next-1"
            name="nextjs-client"
            icon={<Gpt35Icon />}
            active
            onClick={noop}
          />
          <SidebarChat
            id="next-2"
            name={longName}
            icon={null}
            onClick={noop}
          />
          <SidebarChat
            skeleton
            name=""
            id=""
          />
        </ChatsListStyled>
      </Frame>
      <Frame $width={300}>
        <InSidebar>
          <OverriddenChat
            id="overridden"
            name="styled(SidebarChat)"
            className="custom"
            style={{ opacity: 0.9 }}
          />
          <OverriddenChat
            id="overridden-active"
            name="styled(SidebarChat)"
            active
          />
        </InSidebar>
      </Frame>
      <Frame $width={60}>
        <InSidebar open={false}>
          <OverriddenChat
            id="overridden-collapsed"
            name="styled(SidebarChat)"
          />
        </InSidebar>
      </Frame>
      <Frame $height={600}>
        <OverriddenSidebar
          isOpenOnTablet
          user={<User />}
          className="custom"
        >
          <GroupsList style={{ gap: scaledPx(2) }}>
            <Item />
            <Item />
          </GroupsList>
        </OverriddenSidebar>
      </Frame>
    </Row>
    <Row>
      <OverriddenAvatar tariffPlan="BASIC" />
      <OverriddenAvatar
        tariffPlan="ELITE"
        src={avatarSrc}
      />
      <InSidebar>
        <OverriddenToggleButton />
      </InSidebar>
      <OverriddenActionItem icon={<EditIcon />}>Действие</OverriddenActionItem>
      <OverriddenActionItem icon={<EditIcon />}>Действие</OverriddenActionItem>
      <OverriddenListActions />
      <OverriddenMenuItem icon={<ChatsIcon />}>Меню</OverriddenMenuItem>
    </Row>
    <Frame
      $width={200}
      $height={160}
    >
      <Opened click="button">
        <OverriddenLangDropdown lang="ru">
          <LangList>
            <OverriddenLangItem>ru</OverriddenLangItem>
            <OverriddenLangItem data-vr-state="hover">en</OverriddenLangItem>
          </LangList>
        </OverriddenLangDropdown>
      </Opened>
    </Frame>
  </Page>
);

const NestedContent: React.FC = () => (
  <Row>
    <Frame $height={760}>
      <FullSidebar open />
    </Frame>
    <Frame $height={760}>
      <FullSidebar open={false} />
    </Frame>
    <Stage
      $width={280}
      $height={360}
    >
      <Opened
        click="button"
        mouseOver="ul, ul > :first-child"
      >
        <InSidebar open={false}>
          <Menu />
        </InSidebar>
      </Opened>
    </Stage>
    <Frame $width={200}>
      <InSidebar>
        <SidebarToggleButton data-vr-state="hover" />
      </InSidebar>
    </Frame>
  </Row>
);

/**
 * The same parts under nested ThemeProviders: a scheme and a custom theme.
 */
export const NestedThemeMatrix: React.FC = () => {
  const theme = useTheme();
  const customTheme: Theme = {
    ...theme,
    scheme: 'custom',
    colors: {
      ...theme.colors,
      accent: {
        ...theme.colors.accent,
        primary: '#E91E63',
        primaryLight: '#4CAF50',
      },
      grayScale: {
        ...theme.colors.grayScale,
        gray2: '#5D4037',
        gray3: '#33691E',
        gray4: '#263238',
      },
    },
  };

  return (
    <Page>
      <ThemeProvider
        scheme="strawberry"
        mode={theme.mode}
      >
        <NestedContent />
      </ThemeProvider>
      <ThemeProvider
        scheme="custom"
        customTheme={customTheme}
      >
        <NestedContent />
      </ThemeProvider>
    </Page>
  );
};
