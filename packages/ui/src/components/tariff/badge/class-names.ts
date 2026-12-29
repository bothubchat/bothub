// The CSS of Typography and Skeleton first: the text and placeholder classes
// override some of their rules at the same specificity. Their modules, not
// the components: a bundler keeps a bare import only of a file with side
// effects, and the package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import '@/ui/components/skeleton/styles.module.scss';
import classes from './styles.module.scss';
import type { UserTariff } from './types';

export { classes as userTariffBadgeClasses };

const tariffClasses: Record<UserTariff, string> = {
  FREE: `${classes.root} ${classes.free}`,
  BASIC: `${classes.root} ${classes.basic}`,
  PREMIUM: `${classes.root} ${classes.premium}`,
  ELITE: `${classes.root} ${classes.elite}`,
  DELUXE: `${classes.root} ${classes.deluxe}`,
};

/** The classes of a badge element, as UserTariffBadgeStyled rendered them. */
export const getUserTariffBadgeClassName = (
  skeleton: boolean,
  tariff: UserTariff | undefined,
): string => {
  if (skeleton) {
    return `${classes.root} ${classes.skeleton}`;
  }

  return (tariff && tariffClasses[tariff]) ?? classes.root;
};
