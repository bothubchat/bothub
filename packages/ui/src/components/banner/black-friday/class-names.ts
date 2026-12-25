// The CSS of Typography first: the title and the text are Typography
// elements, as the styled(Typography) parts were, and override its font.
// Its module, not the component: a bundler keeps a bare import only of a
// file with side effects, and the package marks the compiled SCSS
// (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import classes from './styles.module.scss';
import type { BlackFridayBannerProps } from './types';

export { classes as blackFridayBannerClasses };

export type BlackFridayBannerVariant = NonNullable<
  BlackFridayBannerProps['$variant']
>;

export interface BlackFridayBannerPartClasses {
  root: string;
  backgroundText: string;
  wave: string;
  container: string;
  title: string;
  description: string;
}

/** The classes of each part for a `$variant`. */
export const blackFridayBannerVariantClasses: Record<
  BlackFridayBannerVariant,
  BlackFridayBannerPartClasses
> = {
  dashboard: {
    root: `${classes.root} ${classes.dashboard}`,
    backgroundText: `${classes['background-text']} ${classes['background-text-dashboard']}`,
    wave: `${classes.wave} ${classes['wave-dashboard']}`,
    container: `${classes.container} ${classes['container-dashboard']}`,
    title: `${classes.title} ${classes['title-dashboard']}`,
    description: `${classes.description} ${classes['description-dashboard']}`,
  },
  main: {
    root: `${classes.root} ${classes.main}`,
    backgroundText: `${classes['background-text']} ${classes['background-text-main']}`,
    wave: `${classes.wave} ${classes['wave-main']}`,
    container: `${classes.container} ${classes['container-main']}`,
    title: classes.title,
    description: `${classes.description} ${classes['description-main']}`,
  },
};

/**
 * The classes of each part for another `$variant` (from untyped code): the
 * styled parts rendered no `adaptive()` block for it.
 */
export const blackFridayBannerBaseClasses: BlackFridayBannerPartClasses = {
  root: classes.root,
  backgroundText: classes['background-text'],
  wave: classes.wave,
  container: classes.container,
  title: classes.title,
  description: classes.description,
};
