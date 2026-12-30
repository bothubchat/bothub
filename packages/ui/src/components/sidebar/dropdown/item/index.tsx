import { IconProvider } from '@/ui/components/icon';
import { Typography } from '@/ui/components/typography';
import { sidebarIconColors } from '../../icon-colors';
import { sidebarDropdownClasses } from '../class-names';

type SidebarDropdownItemProps = {
  icon?: React.ReactNode;
} & React.HTMLAttributes<HTMLButtonElement>;

const handleClick = (e: React.MouseEvent<HTMLButtonElement>): void => {
  e.preventDefault();
  e.stopPropagation();
};

/** An action of SidebarListActions. Styled with an SCSS module. */
export const SidebarDropdownItem: React.FC<SidebarDropdownItemProps> = ({
  icon,
  className,
  children,
  ...props
}) => (
  // eslint-disable-next-line react/button-has-type -- has no type: inside a form it submits
  <button
    onClick={handleClick}
    {...props}
    className={
      className
        ? `${sidebarDropdownClasses.item} ${className}`
        : sidebarDropdownClasses.item
    }
  >
    <IconProvider fill={sidebarIconColors.gray1}>{icon}</IconProvider>
    <Typography
      variant="body-m-regular"
      component="span"
    >
      {children}
    </Typography>
  </button>
);
