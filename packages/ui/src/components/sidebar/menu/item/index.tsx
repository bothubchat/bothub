import React, { useRef, useState } from 'react';
import { Typography } from '@/ui/components/typography';
import {
  getSidebarMenuItemIconClassName,
  getSidebarMenuItemTextClassName,
  sidebarMenuClasses,
} from '../class-names';
import { useSidebar } from '../../context';
import { useSidebarMenu } from '../context';
import { SidebarMenuItemTooltip } from './tooltip';

type SidebarMenuItemProps = {
  icon: React.ReactNode;
  active?: boolean;
  to?: string;
  href?: string;
  as?: React.ElementType;
} & React.PropsWithChildren &
  React.HTMLAttributes<HTMLElement>;

// `forwardedAs` and `theme` never reached the DOM, as when the item was a
// styled component.
type SidebarMenuItemElementProps = React.HTMLAttributes<HTMLElement> & {
  forwardedAs?: unknown;
  theme?: unknown;
};

/**
 * A page in the menu of the sidebar (`as` a router link works). Styled with
 * an SCSS module.
 */
export const SidebarMenuItem: React.FC<SidebarMenuItemProps> = ({
  icon,
  children,
  active = false,
  as: Component = 'li',
  to,
  href,
  className,
  ...props
}) => {
  const { isOpen } = useSidebar();
  const { isShowTooltips } = useSidebarMenu();
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const handleMouseEnter = () => {
    setHovered(true);
  };

  const handleMouseLeave = () => {
    setHovered(false);
  };

  const elementProps: SidebarMenuItemElementProps = props;
  delete elementProps.forwardedAs;
  delete elementProps.theme;

  return (
    <Component
      {...elementProps}
      className={
        className
          ? `${sidebarMenuClasses.item} ${className}`
          : sidebarMenuClasses.item
      }
      to={to}
      href={href}
      ref={ref}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      data-test="sidebar-menu-item"
    >
      <div className={getSidebarMenuItemIconClassName(active)}>{icon}</div>
      <Typography
        className={getSidebarMenuItemTextClassName(active, isOpen)}
        variant="body-m-medium"
      >
        {children}
      </Typography>
      <SidebarMenuItemTooltip
        hovered={hovered}
        hidden={isOpen || !isShowTooltips}
      >
        {children}
      </SidebarMenuItemTooltip>
    </Component>
  );
};
