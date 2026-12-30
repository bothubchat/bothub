import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryDecorator } from '@/ui/story-decorator';
import { Typography } from '@/ui/components/typography';
import {
  Sidebar,
  SidebarListActions,
  SidebarDropdownItem,
  SidebarChat,
  SidebarGroup,
} from '@/ui/components/sidebar';
import { Logo } from '@/ui/components/logo';
import { SidebarLangDropdown, SidebarLangDropdownItem } from '../lang';
import { SidebarMenu, SidebarMenuItem } from '../menu';
import {
  ChatsIcon,
  PresetsBigIcon,
  ReferalIcon,
  TariffIcon,
  BigModelsIcon,
  CoderIcon,
  OrganizationIcon,
  SimpleGearIcon,
  Gpt35Icon,
  GiftIcon,
  CardIcon,
} from '@/ui/icons';
import { SidebarToggleButton } from '../toggle-button';
import { SidebarUser, SidebarUserInfoAvatar } from '../user-info';
import { TextField } from '@/ui/components/text-field';
import { SidebarListChats } from '../list';
import {
  DeleteButton,
  LangList,
  LogoutButton,
  SidebarButtons,
  UpdateTariffButton,
} from '@/ui/stories/slots';
import { part } from '@/ui/utils/part';
import styles from './styles.module.scss';

export type SidebarMeta = Meta<typeof Sidebar>;

export type SidebarStory = StoryObj<typeof Sidebar>;

const LangDropdown = () => (
  <SidebarLangDropdown lang="ru">
    <LangList>
      <SidebarLangDropdownItem>ru</SidebarLangDropdownItem>
      <SidebarLangDropdownItem>en</SidebarLangDropdownItem>
      <SidebarLangDropdownItem>es</SidebarLangDropdownItem>
      <SidebarLangDropdownItem>de</SidebarLangDropdownItem>
      <SidebarLangDropdownItem>fr</SidebarLangDropdownItem>
    </LangList>
  </SidebarLangDropdown>
);

const Menu = () => (
  <SidebarMenu>
    <SidebarMenuItem
      active
      icon={<ChatsIcon />}
    >
      Чаты
    </SidebarMenuItem>
    <SidebarMenuItem icon={<PresetsBigIcon />}>Пресеты</SidebarMenuItem>
    <SidebarMenuItem icon={<ReferalIcon />}>
      Партнерская программа
    </SidebarMenuItem>
    <SidebarMenuItem icon={<TariffIcon />}>Тариф</SidebarMenuItem>
    <SidebarMenuItem icon={<BigModelsIcon />}>Модели</SidebarMenuItem>
    <SidebarMenuItem icon={<OrganizationIcon />}>Организации</SidebarMenuItem>
    <SidebarMenuItem icon={<SimpleGearIcon />}>Настройки</SidebarMenuItem>
    <SidebarMenuItem icon={<CoderIcon />}>Для кодеров</SidebarMenuItem>
    <SidebarMenuItem icon={<GiftIcon />}>Подарки</SidebarMenuItem>
    <SidebarMenuItem icon={<CardIcon />}>Транзакции</SidebarMenuItem>
  </SidebarMenu>
);

const ChatsActions = () => (
  <SidebarListActions>
    <SidebarDropdownItem icon={<ChatsIcon />}>
      Редактировать
    </SidebarDropdownItem>
  </SidebarListActions>
);

const Chat: React.FC<{ skeleton?: boolean }> = ({ skeleton = false }) => (
  <>
    <SidebarChat
      id="chat-1"
      actions={<ChatsActions />}
      name="ЧатЧатЧатЧатЧат ЧатЧатЧатЧатЧатЧатЧат ЧатЧатЧатЧатЧатЧатЧат ЧатЧатЧатЧатЧатЧатЧат ЧатЧатЧатЧатЧатЧатЧат"
      icon={<Gpt35Icon />}
      skeleton={skeleton}
    />
    <SidebarChat
      id="chat-2"
      active
      actions={<ChatsActions />}
      name="Чат"
      icon={<Gpt35Icon />}
      skeleton={skeleton}
    />
    <SidebarChat
      id="chat-3"
      actions={<ChatsActions />}
      name="Чат"
      icon={<Gpt35Icon />}
      skeleton={skeleton}
    />
    <SidebarChat
      id="chat-4"
      actions={<ChatsActions />}
      name="Чат"
      icon={<Gpt35Icon />}
      skeleton={skeleton}
    />
    <SidebarChat
      id="chat-5"
      actions={<ChatsActions />}
      name="Чат"
      icon={<Gpt35Icon />}
      skeleton={skeleton}
    />
    <SidebarChat
      id="chat-6"
      actions={<ChatsActions />}
      name="Чат"
      icon={<Gpt35Icon />}
      skeleton={skeleton}
    />
    <SidebarChat
      id="chat-7"
      actions={<ChatsActions />}
      name="Чат"
      icon={<Gpt35Icon />}
      skeleton={skeleton}
    />
    <SidebarChat
      id="chat-8"
      actions={<ChatsActions />}
      name="Чат"
      icon={<Gpt35Icon />}
      skeleton={skeleton}
    />
    <SidebarChat
      id="chat-9"
      actions={<ChatsActions />}
      name="Чат"
      icon={<Gpt35Icon />}
      skeleton={skeleton}
    />
    <SidebarChat
      id="chat-10"
      actions={<ChatsActions />}
      name="Чат"
      icon={<Gpt35Icon />}
      skeleton={skeleton}
    />
  </>
);

const Chats = ({
  loading,
  actions,
}: {
  loading?: boolean;
  actions?: React.ReactNode;
}) => (
  <>
    <SidebarGroup skeleton />
    <SidebarGroup skeleton />
    <SidebarGroup skeleton />
    <SidebarGroup skeleton>
      <Chat />
    </SidebarGroup>
    <SidebarGroup
      id="group-3"
      skeleton={loading}
      actions={actions}
      name="Чаты"
    >
      <Chat />
    </SidebarGroup>
    <SidebarGroup
      id="group-4"
      skeleton={loading}
      actions={actions}
      name="Пресеты"
    >
      <Chat />
    </SidebarGroup>
    <SidebarGroup
      id="group-5"
      loading
      skeleton={loading}
      actions={actions}
      name="Чат12222221222222222222ы"
    >
      <Chat />
    </SidebarGroup>
    <SidebarGroup
      id="group-6"
      skeleton={loading}
      actions={actions}
      name="Пресеты"
    >
      <Chat />
    </SidebarGroup>
    <SidebarListChats>
      <Chat />
    </SidebarListChats>
  </>
);

const ManyChats: React.FC<{ count: number }> = ({ count }) => (
  <SidebarListChats>
    {Array.from({ length: count }, (_, index) => (
      <SidebarChat
        key={index}
        id={`many-chat-${index}`}
        actions={<ChatsActions />}
        name={`Чат ${index + 1}`}
        icon={<Gpt35Icon />}
        active={index === 2}
      />
    ))}
  </SidebarListChats>
);

const DashboardLayout = part('div')({ className: styles['dashboard-layout'] });

const DashboardMain = part('div')({ className: styles['dashboard-main'] });

const User = () => (
  <SidebarUser
    avatar={
      <SidebarUserInfoAvatar
        src="https://sun9-10.userapi.com/impg/Cj0IN0wgoLVrUC7TLK6OOf7UK122Hs4PrZwjjQ/VcFb3Xn1j1A.jpg?size=640x640&quality=95&sign=8311a1a31d98004967ebaba8d62b2710&type=album"
        alt="Артём"
        tariffPlan="FREE"
      />
    }
    name="Артём"
    caps="9 012 000 000 CAPS"
    updateTariff={<UpdateTariffButton tariff="ELITE" />}
    logout={<LogoutButton />}
  />
);

export const Basic: SidebarStory = {
  args: {
    logo: <Logo />,
    deleteButton: <DeleteButton />,
    lang: <LangDropdown />,
    menu: <Menu />,
    search: (
      <TextField
        placeholder="Поиск"
        type="search"
      />
    ),
    toggle: <SidebarToggleButton />,
    user: <User />,
    buttons: <SidebarButtons createChatLabel="Tooltip text" />,
    children: (
      <Chats
        loading={false}
        actions={<ChatsActions />}
      />
    ),
  },
};

export const Collapsed: SidebarStory = {
  args: {
    ...Basic.args,
    defaultOpen: false,
  },
};

/**
 * Next to the content, like in the dashboard. The content moves in one step
 * (at the start when the sidebar opens, at the end when it collapses) and
 * only the edge of the panel is animated, with transforms: the rows are
 * neither remounted nor laid out on every frame.
 */
export const WithContent: SidebarStory = {
  args: {
    ...Basic.args,
    children: <ManyChats count={200} />,
  },
  render: (args) => (
    <DashboardLayout>
      <Sidebar {...args} />
      <DashboardMain>
        {Array.from({ length: 12 }, (_, index) => (
          <Typography key={index}>
            Сообщение {index + 1}. Контент рядом с сайдбаром сдвигается один
            раз, а край панели едет сам по себе.
          </Typography>
        ))}
      </DashboardMain>
    </DashboardLayout>
  ),
};

export default {
  title: 'Components/Sidebar',
  component: Sidebar,
  decorators: [StoryDecorator({ scale: 'dashboard' })],
  argTypes: {
    children: {
      table: {
        disable: true,
      },
    },
    user: {
      table: {
        disable: true,
      },
    },
    toggle: {
      table: {
        disable: true,
      },
    },
  },
} as SidebarMeta;
