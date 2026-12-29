import {
  ScrollbarShadow,
  ScrollbarShadowsProps,
} from '@/ui/components/scrollbar';
import { themeVariableName } from '@/ui/theme/vars';

/**
 * The shadows of the body's scrollbar, in the color of the window
 * (`colors.grayScale.gray3`, a variable the root ThemeProvider sets): one
 * object for every window, so that the Scrollbar context doesn't change when
 * a window rerenders.
 */
export const modalWindowBodyScrollShadows: ScrollbarShadowsProps = {
  color: `var(${themeVariableName('colors.grayScale.gray3')})`,
  top: <ScrollbarShadow side="top" />,
  bottom: <ScrollbarShadow side="bottom" />,
};
