import React, { useEffect, useRef } from 'react';
import { styled } from 'styled-components';
import {
  DndContext,
  PointerSensor,
  UniqueIdentifier,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { Globals } from '@react-spring/web';
import { Button, ButtonVariant } from '@/ui/components/button';
import { Checkbox } from '@/ui/components/checkbox';
import { FooterMobile } from '@/ui/components/footer';
import { Logo } from '@/ui/components/logo';
import {
  Sidebar,
  SidebarAddGroupButton,
  SidebarAvatarSkeleton,
  SidebarBodyScrollbarWrapper,
  SidebarBottom,
  SidebarBoxContainer,
  SidebarButtons,
  SidebarButtonsStyled,
  SidebarChat,
  SidebarContent,
  SidebarCreateChatButton,
  SidebarDeleteButton,
  SidebarDivider,
  SidebarDropdownItem,
  SidebarEditButton,
  SidebarGroup,
  SidebarGroupsList,
  SidebarHead,
  SidebarLangDropdown,
  SidebarLangDropdownContent,
  SidebarLangDropdownItem,
  SidebarLangDropdownList,
  SidebarLangDropdownStyled,
  SidebarLangDropdownToggler,
  SidebarLangDropdownTogglerArrow,
  SidebarLangDropdownTogglerIcon,
  SidebarLangDropdownTogglerText,
  SidebarListActions,
  SidebarListChats,
  SidebarMenu,
  SidebarMenuItem,
  SidebarPanel,
  SidebarProvider,
  SidebarSearchBox,
  SidebarSearchButton,
  SidebarSortButton,
  SidebarStyled,
  SidebarToggleBox,
  SidebarToggleButton,
  SidebarToolbar,
  SidebarTop,
  SidebarUser,
  SidebarUserAvatarBox,
  SidebarUserBox,
  SidebarUserBoxAvatar,
  SidebarUserCaps,
  SidebarUserInfo,
  SidebarUserInfoAvatar,
  SidebarUserInfoLogoutButton,
  SidebarUserInfoTariff,
  SidebarUserInfoUpdateTariffBadge,
  SidebarUserInfoUpdateTariffBadgeText,
  SidebarUserInfoUpdateTariffButton,
  SidebarUserInfoUpdateTariffButtonText,
  SidebarUserName,
  SidebarUserSkeleton,
  SidebarUserStyled,
  SidebarUserTextBox,
  SidebarWrapper,
} from '@/ui/components/sidebar';
import { TextField } from '@/ui/components/text-field';
import { Tooltip } from '@/ui/components/tooltip';
import { TariffPlan } from '@/ui/components/types';
import { Typography } from '@/ui/components/typography';
import {
  ChatsIcon,
  EditIcon,
  Gpt35Icon,
  ManageChatIcon,
  PresetsBigIcon,
  SortDescendingIcon,
  TariffIcon,
  TrashIcon,
} from '@/ui/icons';
import { Theme, ThemeProvider, useTheme } from '@/ui/theme';

// Sidebar and all its parts (the chat rows, the groups, the lists, the menu,
// the lang dropdown, the actions of a row, the user info, the buttons) open
// and collapsed, in every state and with everything that opens open, the
// overrides apps write with styled() and a nested theme: the visual
// regression check of their migration to SCSS modules (see
// docs/scss-modules.md). The 900 and 375 px frames show the drawer and the
// phone layout.

// The open animations of react-spring end at once, so that the screenshots
// of two builds show the same frame. Only the stories of this matrix load
// this module.
Globals.assign({ skipAnimation: true });

const noop = () => {};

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
  min-width: 140px;
`;

const Frame = styled.div<{ $width?: number; $height?: number }>`
  position: relative;
  box-sizing: border-box;
  width: ${({ $width }) => ($width ? `${$width}px` : 'auto')};
  height: ${({ $height }) => ($height ? `${$height}px` : 'auto')};
  border: 1px dashed #555;
`;

// The containing block of the fixed parts inside: a transform makes an
// element the containing block of its fixed descendants.
const Stage = styled(Frame)`
  transform: translateZ(0);
`;

// As wide as the rows of a sidebar.
const Column = styled.div<{ $collapsed?: boolean }>`
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: ${({ $collapsed }) => ($collapsed ? '42px' : '300px')};
`;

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
    <SidebarLangDropdownList>
      <SidebarLangDropdownItem>ru</SidebarLangDropdownItem>
      <SidebarLangDropdownItem data-vr-state="hover">
        en
      </SidebarLangDropdownItem>
      <SidebarLangDropdownItem>es</SidebarLangDropdownItem>
    </SidebarLangDropdownList>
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

const UpdateTariff: React.FC<{ tariff?: string; state?: string }> = ({
  tariff = 'ELITE',
  state,
}) => (
  <SidebarUserInfoUpdateTariffButton data-vr-state={state}>
    <SidebarUserInfoUpdateTariffBadge>
      <SidebarUserInfoUpdateTariffBadgeText>
        {tariff}
      </SidebarUserInfoUpdateTariffBadgeText>
    </SidebarUserInfoUpdateTariffBadge>
    <SidebarUserInfoUpdateTariffButtonText>
      Обновить тариф
    </SidebarUserInfoUpdateTariffButtonText>
  </SidebarUserInfoUpdateTariffButton>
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
    updateTariff={<UpdateTariff />}
    logout={<SidebarUserInfoLogoutButton />}
    alwaysOpen={alwaysOpen}
  />
);

const Buttons: React.FC = () => (
  <>
    <Tooltip
      align="center"
      placement="center-right"
      label="Новый чат"
    >
      <SidebarCreateChatButton variant="primary" />
    </Tooltip>
    <SidebarAddGroupButton variant="secondary" />
    <SidebarSearchButton variant="secondary" />
    <SidebarEditButton variant="secondary" />
  </>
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
    buttons={<Buttons />}
    search={
      <TextField
        placeholder="Поиск"
        type="search"
      />
    }
    deleteButton={<SidebarDeleteButton>Удалить</SidebarDeleteButton>}
    banner={<Frame $height={40} />}
    user={<User />}
    aria-label="Сайдбар"
    {...props}
  >
    <SidebarGroupsList>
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
    </SidebarGroupsList>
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
                <SidebarGroupsList>
                  <GroupStates />
                </SidebarGroupsList>
              </Column>
            </InSidebar>
          </Frame>
        )),
      )}
    </Row>
    <Row>
      {/* The padding of the list: from the sidebar or from the prop */}
      {[true, false].map((open) =>
        [undefined, true, false].map((isSidebarOpen) => (
          <Frame
            key={`${open}-${isSidebarOpen}`}
            $width={140}
          >
            <InSidebar open={open}>
              <SidebarGroupsList $isSidebarOpen={isSidebarOpen}>
                <Frame $height={20} />
                <Frame $height={20} />
              </SidebarGroupsList>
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

/** The lang dropdown closed, hovered and open, and its styled parts. */
export const LangDropdownMatrix: React.FC = () => (
  <Page>
    <Row>
      <Label>closed, hover</Label>
      <LangDropdown />
      <LangDropdown state="hover" />
    </Row>
    <Row>
      <Label>parts</Label>
      {[false, true].map((open) => (
        <Frame
          key={String(open)}
          $width={120}
          $height={120}
        >
          <SidebarLangDropdownStyled>
            <SidebarLangDropdownToggler $open={open}>
              <SidebarLangDropdownTogglerIcon />
              <SidebarLangDropdownTogglerText>
                en
              </SidebarLangDropdownTogglerText>
              <SidebarLangDropdownTogglerArrow />
            </SidebarLangDropdownToggler>
            <SidebarLangDropdownContent>
              <SidebarLangDropdownList>
                <li>en</li>
              </SidebarLangDropdownList>
            </SidebarLangDropdownContent>
          </SidebarLangDropdownStyled>
        </Frame>
      ))}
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

/** The user info, its skeleton and the parts apps build it of. */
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
      <SidebarUserInfoAvatar tariffPlan="PREMIUM">
        <SidebarAvatarSkeleton />
      </SidebarUserInfoAvatar>
      <SidebarAvatarSkeleton />
    </Row>
    <Row>
      <Label>update tariff</Label>
      {['FREE', 'Basic', 'premium', 'ELITE'].map((tariff) => (
        <UpdateTariff
          key={tariff}
          tariff={tariff}
        />
      ))}
      {['hover', 'active', 'hover active', 'focus focus-visible'].map(
        (state) => (
          <UpdateTariff
            key={state}
            state={state}
          />
        ),
      )}
    </Row>
    <Row>
      <Label>tariff, logout</Label>
      <Frame $width={200}>
        <SidebarUserInfoTariff>Тариф ELITE</SidebarUserInfoTariff>
      </Frame>
      {[undefined, 'hover', 'active', 'focus-visible'].map((state) => (
        <SidebarUserInfoLogoutButton
          key={String(state)}
          data-vr-state={state}
        />
      ))}
      <SidebarUserInfoLogoutButton disabled />
    </Row>
    <Row>
      <Label>parts</Label>
      <Frame $width={330}>
        <SidebarUserStyled>
          <SidebarUserBox>
            <SidebarUserInfo>
              <SidebarUserAvatarBox>
                <SidebarUserBoxAvatar>
                  <SidebarUserInfoAvatar />
                </SidebarUserBoxAvatar>
              </SidebarUserAvatarBox>
              <SidebarUserTextBox>
                <SidebarUserName>Имя</SidebarUserName>
                <SidebarUserCaps>12 CAPS</SidebarUserCaps>
              </SidebarUserTextBox>
            </SidebarUserInfo>
          </SidebarUserBox>
        </SidebarUserStyled>
      </Frame>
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

const variants: ButtonVariant[] = [
  'primary',
  'primary-transparent',
  'primary-outline',
  'secondary',
  'text',
];

const states = [undefined, 'hover', 'active', 'hover active', 'focus-visible'];

/** The buttons of the sidebar in every state, and the toggle button. */
export const ButtonsMatrix: React.FC = () => (
  <Page>
    {variants.map((variant) =>
      states.map((state) => (
        <Row key={`${variant}-${state}`}>
          <Label>
            {variant} {state}
          </Label>
          <SidebarCreateChatButton
            variant={variant}
            data-vr-state={state}
          />
          <SidebarAddGroupButton
            variant={variant}
            data-vr-state={state}
          />
          <SidebarSearchButton
            variant={variant}
            data-vr-state={state}
          />
          <SidebarEditButton
            variant={variant}
            data-vr-state={state}
          />
          <SidebarSortButton
            variant={variant}
            data-vr-state={state}
          >
            <SortDescendingIcon />
          </SidebarSortButton>
        </Row>
      )),
    )}
    <Row>
      <Label>disabled</Label>
      <SidebarCreateChatButton disabled />
      <SidebarAddGroupButton
        variant="secondary"
        disabled
      />
      <SidebarSearchButton
        variant="primary"
        disabled
      />
      <SidebarEditButton
        variant="secondary"
        disabled
      />
    </Row>
    <Row>
      <Label>delete</Label>
      <Frame $width={300}>
        <SidebarDeleteButton>Удалить выбранные</SidebarDeleteButton>
        <SidebarDeleteButton
          variant="secondary"
          data-vr-state="hover"
        >
          Удалить выбранные
        </SidebarDeleteButton>
      </Frame>
    </Row>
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
        <Frame $width={300}>
          <SidebarButtonsStyled $open={open}>
            <Buttons />
          </SidebarButtonsStyled>
        </Frame>
      </Row>
    ))}
  </Page>
);

const Item: React.FC = () => <Frame $height={24}>item</Frame>;

/** The exported styled parts of Sidebar, put together by hand. */
export const PartsMatrix: React.FC = () => (
  <Page>
    <Row>
      {[true, false].map((open) =>
        [true, false].map((scrollable) => (
          <Frame
            key={`${open}-${scrollable}`}
            $height={560}
          >
            <SidebarStyled
              $isOpen={open}
              $isHide={false}
              $isOpenOnTablet
            >
              <SidebarPanel>
                <SidebarTop $isOpen={open}>
                  <SidebarHead $isOpen={open}>
                    <Item />
                    <Item />
                    <Item />
                  </SidebarHead>
                  <SidebarDivider $isOpen={open} />
                  <SidebarToolbar $isOpen={open}>
                    <SidebarButtons>
                      <Item />
                      <Item />
                    </SidebarButtons>
                    <SidebarToggleBox>
                      <Item />
                    </SidebarToggleBox>
                  </SidebarToolbar>
                  <SidebarSearchBox>
                    <Item />
                  </SidebarSearchBox>
                </SidebarTop>
                <SidebarContent>
                  <SidebarWrapper
                    $isOpen={open}
                    $isScrollable={scrollable}
                  >
                    <SidebarBodyScrollbarWrapper $isOpen={open}>
                      {Array.from({ length: scrollable ? 20 : 2 }, (_, i) => (
                        <Item key={i} />
                      ))}
                    </SidebarBodyScrollbarWrapper>
                  </SidebarWrapper>
                </SidebarContent>
                <SidebarBoxContainer>
                  <Item />
                </SidebarBoxContainer>
                <SidebarBoxContainer />
                <SidebarSearchBox />
                <SidebarBottom>
                  <Item />
                </SidebarBottom>
                <SidebarBottom />
              </SidebarPanel>
            </SidebarStyled>
          </Frame>
        )),
      )}
    </Row>
  </Page>
);

// The chats list of nextjs-client: SidebarChat without a Sidebar around.
const ChatsListStyled = styled.div`
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const OverriddenSidebar = styled(Sidebar)`
  border-radius: 4px;
  outline: 2px solid #4caf50;
  ${SidebarPanel} {
    padding: 8px 0;
    background: #20304a;
  }
  ${SidebarDivider} {
    background: #e91e63;
  }
  ${SidebarUserStyled} {
    border-color: #e91e63;
  }
  ${SidebarUserName} {
    color: #ffc107;
  }
  ${SidebarGroupsList} {
    gap: 2px;
  }
`;

const OverriddenChat = styled(SidebarChat)`
  background: #33691e;
  min-height: 48px;
  border-radius: 2px;
  & > div {
    gap: 2px;
  }
  & p {
    color: #ffc107;
  }
`;

const OverriddenAvatar = styled(SidebarUserInfoAvatar)`
  width: 56px;
  height: 56px;
  &::before {
    border-width: 4px;
  }
`;

const OverriddenToggleButton = styled(SidebarToggleButton)`
  padding: 8px;
  background: #33691e;
`;

const OverriddenEditButton = styled(SidebarEditButton)`
  padding: 16px;
  svg path {
    stroke: #ffc107;
  }
`;

const OverriddenAddGroupButton = styled(SidebarAddGroupButton)`
  background: #33691e;
`;

const OverriddenTariffButton = styled(SidebarUserInfoUpdateTariffButton)`
  background: #33691e;
  padding: 12px;
  ${SidebarUserInfoUpdateTariffBadge} {
    background-color: #ffc107;
  }
  ${SidebarUserInfoUpdateTariffButtonText} {
    color: #e91e63;
  }
`;

const OverriddenLangItem = styled(SidebarLangDropdownItem)`
  color: #ffc107;
  font-size: 12px;
`;

const OverriddenActionItem = styled(SidebarDropdownItem)`
  padding: 2px;
  background: #33691e;
`;

const OverriddenListActions = styled(SidebarListActions)`
  align-self: flex-end;
  outline: 1px solid #e91e63;
`;

const OverriddenLangDropdown = styled(SidebarLangDropdown)`
  outline: 1px solid #e91e63;
  ${SidebarLangDropdownTogglerText} {
    font-size: 24px;
  }
`;

const OverriddenMenuItem = styled(SidebarMenuItem)`
  gap: 2px;
  outline: 1px solid #e91e63;
`;

/** The overrides apps write with styled() and selectors of the parts. */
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
            forwardedAs="section"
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
          <SidebarGroupsList>
            <Item />
            <Item />
          </SidebarGroupsList>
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
      <OverriddenEditButton variant="primary" />
      <OverriddenEditButton variant="secondary" />
      <OverriddenAddGroupButton variant="secondary" />
      <OverriddenTariffButton>
        <SidebarUserInfoUpdateTariffBadge>
          <SidebarUserInfoUpdateTariffBadgeText>
            BASIC
          </SidebarUserInfoUpdateTariffBadgeText>
        </SidebarUserInfoUpdateTariffBadge>
        <SidebarUserInfoUpdateTariffButtonText>
          Обновить
        </SidebarUserInfoUpdateTariffButtonText>
      </OverriddenTariffButton>
      <OverriddenActionItem icon={<EditIcon />}>Действие</OverriddenActionItem>
      <OverriddenActionItem
        icon={<EditIcon />}
        forwardedAs="a"
      >
        Действие
      </OverriddenActionItem>
      <OverriddenListActions />
      <OverriddenMenuItem icon={<ChatsIcon />}>Меню</OverriddenMenuItem>
    </Row>
    <Frame
      $width={200}
      $height={160}
    >
      <Opened click="button">
        <OverriddenLangDropdown lang="ru">
          <SidebarLangDropdownList>
            <OverriddenLangItem>ru</OverriddenLangItem>
            <OverriddenLangItem data-vr-state="hover">en</OverriddenLangItem>
          </SidebarLangDropdownList>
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
      <SidebarUserInfoTariff>Тариф</SidebarUserInfoTariff>
      <UpdateTariff tariff="FREE" />
      <UpdateTariff tariff="BASIC" />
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
