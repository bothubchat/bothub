import { IconProvider } from '@/ui/components/icon';
import { Typography } from '@/ui/components/typography';
import { sidebarIconColors } from '../../icon-colors';
import { sidebarDropdownClasses } from '../class-names';

type SidebarDropdownItemProps = {
  icon?: React.ReactNode;
} & React.HTMLAttributes<HTMLButtonElement>;

// What a styled() wrapper passes on besides the props of an item: with
// `forwardedAs` it picks the element as `as`, like it did when the item was a
// styled component. `forwardedAs` and `theme` never reached the DOM.
type SidebarDropdownItemElementProps =
  React.HTMLAttributes<HTMLButtonElement> & {
    forwardedAs?: unknown;
    theme?: unknown;
  };

const handleClick = (e: React.MouseEvent<HTMLButtonElement>): void => {
  e.preventDefault();
  e.stopPropagation();
};

/** An action of SidebarListActions. Styled with an SCSS module. */
export const SidebarDropdownItem: React.FC<SidebarDropdownItemProps> = ({
  icon,
  className,
  children,
  as: Component = 'button',
  ...props
}: SidebarDropdownItemProps & { as?: React.ElementType }) => {
  const elementProps: SidebarDropdownItemElementProps = props;
  delete elementProps.forwardedAs;
  delete elementProps.theme;

  return (
    <Component
      onClick={handleClick}
      {...elementProps}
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
    </Component>
  );
};
