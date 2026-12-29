// The CSS of Typography and Button first: the label, description, discount
// and popular text classes go on Typography elements, the enterprise button
// class on a Button, and override some of their rules at the same
// specificity. Their modules, not the components: a bundler keeps a bare
// import only of a file with side effects, and the package marks the
// compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import '@/ui/components/button/styles.module.scss';
import classes from './styles.module.scss';
import type { TariffType } from './types';

export { classes as tariffCardClasses };

export type TariffCardVariantName = TariffType | 'ENTERPRISE';

const areaClasses: Record<TariffCardVariantName, string> = {
  FREE: classes.free,
  BASIC: classes.basic,
  PREMIUM: classes.premium,
  DELUXE: classes.deluxe,
  ELITE: classes.elite,
  ENTERPRISE: classes.enterprise,
};

const labelClasses: Record<TariffCardVariantName, string> = {
  FREE: classes.label,
  BASIC: `${classes.label} ${classes['label-basic']}`,
  PREMIUM: `${classes.label} ${classes['label-premium']}`,
  DELUXE: `${classes.label} ${classes['label-deluxe']}`,
  ELITE: `${classes.label} ${classes['label-elite']}`,
  ENTERPRISE: `${classes.label} ${classes['label-enterprise']}`,
};

const join = (...classNames: (string | false | undefined)[]): string =>
  classNames.filter(Boolean).join(' ');

/** The outer element, as TariffCardIsPopular rendered it. */
export const getTariffCardRootClassName = (
  variant: TariffCardVariantName,
  popular: boolean,
): string =>
  join(classes.root, areaClasses[variant], popular && classes.popular);

/** The card, as TariffCardStyled rendered it. */
export const getTariffCardClassName = ({
  variant,
  active,
  clickable,
}: {
  variant: TariffCardVariantName;
  active: boolean;
  clickable: boolean;
}): string =>
  join(
    classes.card,
    clickable && classes.clickable,
    variant !== 'ENTERPRISE' && !active && classes.hoverable,
    active && classes.active,
  );

/** The grid of the card head, as TariffCardStyledContent rendered it. */
export const getTariffCardContentClassName = (withoutRadio: boolean): string =>
  withoutRadio
    ? `${classes.content} ${classes['content-without-radio']}`
    : classes.content;

/** The label of a variant, as TariffCardLabel rendered it. */
export const getTariffCardLabelClassName = (
  variant: TariffCardVariantName,
): string => labelClasses[variant] ?? classes.label;
