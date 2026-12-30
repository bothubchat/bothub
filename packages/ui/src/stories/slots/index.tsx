import React from 'react';
import { Badge } from '@/ui/components/badge';
import { Button, ButtonProps } from '@/ui/components/button';
import { Image } from '@/ui/components/image';
import { Tooltip } from '@/ui/components/tooltip';
import { Typography } from '@/ui/components/typography';
import {
  AddChatIcon,
  AddGroupIcon,
  LogoutIcon,
  ManageChatIcon,
  Plus2Icon,
  SearchSimpleIcon,
  TrashIcon,
} from '@/ui/icons';
import { part } from '@/ui/utils/part';
import styles from './styles.module.scss';

// What an app puts into the props of the components (`actions`, `toolbar`,
// `label`): of its own, with styles of its own. For several stories.

/** `button` of an ENTERPRISE TariffCard: a link, unless `component` is given. */
export const EnterpriseButton: React.FC<ButtonProps> = (props) => (
  <Button
    component="a"
    {...props}
    variant="primary-transparent"
    className="bh-tariff-card__enterprise-button"
  />
);

/** `toolbar` of a Block. */
export const Toolbar = part('div')({ className: styles.toolbar });

/**
 * `actions` of a card: they show while the card is hovered, always on a touch
 * screen. `$hidden`: only their place, in a skeleton.
 */
export const CardActions = part('div')<{ $hidden?: boolean }>(
  ({ $hidden }) => ({
    className: $hidden ? styles['card-actions-hidden'] : styles['card-actions'],
  }),
);

/** `categories` of a PresetCard. */
export const CardCategories = part('div')({
  className: 'bh-preset-card__categories',
});

export const CardCategory = part(Badge)({
  variant: 'blue',
  className: 'bh-preset-card__category',
});

/** `image` of a Chip. */
export const ChipPicture = part(Image)({
  width: 18,
  height: 18,
  className: styles['chip-picture'],
});

/** `label` of a Tooltip: a picture above its text. */
export const TooltipColumn = part('div')({
  className: styles['tooltip-column'],
});

export const TooltipPicture = part(Image)({
  className: styles['tooltip-picture'],
});

/** `add` of Bookmarks. */
export const AddButton: React.FC<{ disabled?: boolean }> = ({ disabled }) => (
  <Button disabled={disabled}>
    <Plus2Icon />
  </Button>
);

/** `add` of DeveloperKeys. */
export const AddKeyButton = part(Button)({
  size: 'md',
  startIcon: <Plus2Icon />,
  iconSize: 18,
});

/** The content of a TableCell: a text and a button next to it. */
export const CellText = part(Typography)({
  variant: 'body-s-medium',
  className: 'bh-table-cell__text',
});

/** `buttons` of a Sidebar. */
export const SidebarButtons: React.FC<{ createChatLabel: string }> = ({
  createChatLabel,
}) => (
  <>
    <Tooltip
      align="center"
      placement="center-right"
      label={createChatLabel}
    >
      <Button>
        <AddChatIcon />
      </Button>
    </Tooltip>
    <Button
      variant="secondary"
      className={styles['add-group-button']}
    >
      <AddGroupIcon />
    </Button>
    <Button
      variant="secondary"
      className={styles['search-button']}
    >
      <SearchSimpleIcon size={16} />
    </Button>
    <Button
      variant="secondary"
      className={styles['edit-button']}
    >
      <ManageChatIcon />
    </Button>
  </>
);

/** `deleteButton` of a Sidebar. */
export const DeleteButton: React.FC<React.PropsWithChildren> = ({
  children,
}) => (
  <Button
    fullWidth
    startIcon={<TrashIcon />}
  >
    {children}
  </Button>
);

/** The groups and the chats of a Sidebar. */
export const GroupsList = part('div')({ className: styles['groups-list'] });

/** The languages of a SidebarLangDropdown. */
export const LangList = part('ul')({ className: styles['lang-list'] });

/** `logout` of a SidebarUser. */
export const LogoutButton: React.FC<{ disabled?: boolean }> = ({
  disabled,
}) => (
  <Button
    variant="text"
    iconSize={18}
    className={styles['logout-button']}
    disabled={disabled}
  >
    <LogoutIcon />
  </Button>
);

/** `updateTariff` of a SidebarUser: a tariff and what to do with it. */
export const UpdateTariffButton: React.FC<
  Omit<React.ComponentProps<'button'>, 'children'> & { tariff: string }
> = ({ tariff, className = '', ...props }) => (
  <button
    type="button"
    {...props}
    className={`${styles['tariff-button']} ${className}`}
  >
    <span className={styles['tariff-badge']}>
      <Typography
        variant="body-m-semibold"
        className={styles['tariff-name']}
      >
        {tariff}
      </Typography>
    </span>
    <Typography
      variant="body-m-medium"
      className={styles['tariff-text']}
    >
      Обновить тариф
    </Typography>
  </button>
);
