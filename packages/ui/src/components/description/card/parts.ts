import { Typography } from '@/ui/components/typography';
import { Button } from '@/ui/components/button';
import { part } from '@/ui/utils/part';
import { descriptionCardClasses as classes } from './class-names';

/** The title of a card, for a `title` that isn't a plain string. */
export const DescriptionCardTitle = part(Typography)({
  variant: 'body-xl-semibold',
  component: 'h3',
  className: classes.title,
});

/** The text of a card, for a `text` that isn't a plain string. */
export const DescriptionCardText = part(Typography)({
  variant: 'body-m-regular',
  component: 'p',
  className: classes.text,
});

/** The buttons of a card (DescriptionCardButton), a child of it. */
export const DescriptionCardButtonsWrapper = part('div')({
  className: classes.buttons,
});

export const DescriptionCardButton = part(Button)({});

/** A list of a card (DescriptionCardLiStled items), a child of it. */
export const DescriptionCardUlStyled = part('ul')({
  className: classes.list,
});

/** An item of DescriptionCardUlStyled: an icon and DescriptionCardLiContent. */
export const DescriptionCardLiStled = part('li')({
  className: classes['list-item'],
});

export const DescriptionCardLiContent = part(Typography)({
  variant: 'body-m-medium',
});
