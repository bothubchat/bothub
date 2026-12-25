import { Typography } from '@/ui/components/typography';
import {
  getMessageActionsOptionClassName,
  messageActionsClasses as classes,
} from '../class-names';

export const MenuOption = ({
  children,
  active,
  disabled,
  onClick,
}: {
  children: React.ReactNode;
  /** Нажатое состояние действия, ушедшего в меню */
  active?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}) => (
  <button
    type="button"
    role="menuitem"
    className={getMessageActionsOptionClassName(active)}
    disabled={disabled}
    onClick={onClick}
  >
    {children}
  </button>
);

/** Содержимое пункта: значок и подпись */
export const MenuOptionContent = ({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children?: React.ReactNode;
}) => (
  <div className={classes['option-content']}>
    {icon}
    <Typography
      variant="body-m-regular"
      className={classes['option-text']}
    >
      {children}
    </Typography>
  </div>
);
