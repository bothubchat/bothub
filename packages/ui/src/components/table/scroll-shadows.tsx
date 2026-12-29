import {
  ScrollbarShadow,
  ScrollbarShadowsProps,
} from '@/ui/components/scrollbar';
import { themeVariableName } from '@/ui/theme/vars';

/**
 * The shadows of the scrollbar, in the color of the cells
 * (`colors.base.black`, a variable the root ThemeProvider sets): one object
 * for the tables without `scrollShadows`, so that the Scrollbar context
 * doesn't change when they rerender.
 */
export const tableScrollShadows: ScrollbarShadowsProps = {
  color: `var(${themeVariableName('colors.base.black')})`,
  left: <ScrollbarShadow side="left" />,
  right: <ScrollbarShadow side="right" />,
};

/** The shadows of a table with `scrollShadows`. */
export const getTableScrollShadows = (
  scrollShadows: ScrollbarShadowsProps | undefined,
): ScrollbarShadowsProps =>
  scrollShadows
    ? { ...tableScrollShadows, ...scrollShadows }
    : tableScrollShadows;
