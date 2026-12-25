// The CSS of Typography and Button first: the day of the week class goes on
// a Typography and overrides its color at the same specificity, the footer
// button class goes on a Button. Their modules, not the components: a
// bundler keeps a bare import only of a file with side effects, and the
// package marks the compiled SCSS (`*.scss.js`) so.
import '@/ui/components/typography/styles.module.scss';
import '@/ui/components/button/styles.module.scss';
import classes from './styles.module.scss';

export { classes as datepickerCalendarClasses };

export interface DatepickerDayState {
  active: boolean;
  outRange: boolean;
  startDate: boolean;
  finishDate: boolean;
  betweenSelected: boolean;
}

/** The classes of a day, as DateGridInteractiveItem rendered them. */
export const getDatepickerDayClassName = ({
  active,
  outRange,
  startDate,
  finishDate,
  betweenSelected,
}: DatepickerDayState): string => {
  let outRangeClassName: string | undefined;
  if (outRange) {
    outRangeClassName = active
      ? classes['day-out-range-active']
      : classes['day-out-range'];
  }

  return [
    classes.item,
    classes.day,
    active && classes['day-active'],
    outRangeClassName,
    startDate && classes['day-start'],
    finishDate && classes['day-finish'],
    betweenSelected && classes['day-between'],
  ]
    .filter(Boolean)
    .join(' ');
};
