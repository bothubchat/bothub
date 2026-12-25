import { PropsWithChildren } from 'react';
import { Typography } from '@/ui/components/typography';
import { themeVariableName } from '@/ui/theme/vars';
import {
  getSidebarMenuTooltipClassName,
  sidebarMenuClasses,
} from '../class-names';

// The background of the text. An attribute, as it was: any rule of a
// consumer wins over it.
const arrowFill = `var(${themeVariableName('tokens.divider')})`;

export const SidebarMenuItemTooltip: React.FC<
  {
    hovered: boolean;
    hidden?: boolean;
    active?: boolean;
  } & PropsWithChildren
> = ({ hovered, children, hidden }) => (
  <div className={getSidebarMenuTooltipClassName(!hidden, hovered)}>
    <svg
      className={sidebarMenuClasses['tooltip-arrow']}
      width="9"
      height="7"
      viewBox="0 0 9 7"
      fill="none"
    >
      <path
        d="M3.73201 6.0791C4.13179 6.55848 4.86821 6.55848 5.26799 6.0791L8.7611 1.89047C9.30422 1.2392 8.84112 0.25 7.99311 0.25H1.00689C0.15888 0.25 -0.304218 1.2392 0.2389 1.89046L3.73201 6.0791Z"
        fill={arrowFill}
      />
    </svg>
    <Typography
      className={sidebarMenuClasses['tooltip-text']}
      variant="body-s-medium"
    >
      {children}
    </Typography>
  </div>
);
