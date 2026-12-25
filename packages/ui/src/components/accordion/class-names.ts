// The CSS of Typography first: the label and the text of an accordion are
// Typography elements, as the styled(Typography) parts were. Its module, not
// the component: a bundler keeps a bare import only of a file with side
// effects, and the package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import classes from './styles.module.scss';

export { classes as accordionClasses };

const join = (...classNames: (string | false | undefined)[]): string =>
  classNames.filter(Boolean).join(' ');

// The classes of each part, as the styled parts rendered them.

export interface AccordionPartState {
  open: boolean;
  /** `variant` is `default`. */
  defaultVariant: boolean;
}

export const getAccordionHeadClassName = ({
  open,
  defaultVariant,
}: AccordionPartState): string =>
  join(
    classes.head,
    defaultVariant && classes['head-default'],
    open && classes['head-open'],
  );

export const getAccordionArrowClassName = (open: boolean): string =>
  open ? `${classes.arrow} ${classes['arrow-open']}` : classes.arrow;

export const getAccordionBodyClassName = ({
  open,
  defaultVariant,
}: AccordionPartState): string =>
  join(
    classes.body,
    defaultVariant && classes['body-default'],
    open ? classes['body-open'] : classes['body-closed'],
    open && !defaultVariant && classes['body-with-icon-open'],
  );

export const getAccordionContentClassName = (open: boolean): string =>
  `${classes.content} ${open ? classes['content-open'] : classes['content-closed']}`;

export const getAccordionTextClassName = (open: boolean): string =>
  open ? classes.text : `${classes.text} ${classes['text-closed']}`;
