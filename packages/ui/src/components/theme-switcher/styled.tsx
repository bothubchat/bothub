import { styled } from 'styled-components';
import { ThemeSwitcherMode } from './types';
import {
  getThemeSwitcherItemBackgroundClassName,
  themeSwitcherClasses,
} from './class-names';

// ThemeSwitcher renders plain elements with the classes of
// `styles.module.scss`. The parts below are exported from the package, no app
// uses them: they add those classes and no rules of their own, and their
// component id is the class of the part, so `${ThemeSwitcherItem}` in a
// styled component selects the items of a ThemeSwitcher too. Called without a
// template literal, so that babel-plugin-styled-components doesn't replace
// the ids.

/** @deprecated Use `ThemeSwitcher`. */
export const ThemeSwitcherStyled = styled.div.withConfig({
  componentId: themeSwitcherClasses.root,
})({});

/** @deprecated Use `ThemeSwitcher`. */
export const ThemeSwitcherList = styled.span.withConfig({
  componentId: themeSwitcherClasses.list,
})({});

/** @deprecated Use `ThemeSwitcher`. */
export const ThemeSwitcherItem = styled.button.withConfig({
  componentId: themeSwitcherClasses.item,
})({});

export interface ThemeSwitcherItemBackgroundProps {
  $mode: ThemeSwitcherMode;
}

/** @deprecated Use `ThemeSwitcher`. */
export const ThemeSwitcherItemBackground = styled.span
  .attrs<ThemeSwitcherItemBackgroundProps>(({ $mode }) => ({
    className: getThemeSwitcherItemBackgroundClassName($mode),
  }))
  .withConfig({ componentId: themeSwitcherClasses['item-background'] })({});

/** @deprecated Use `ThemeSwitcher`. */
export const ThemeSwitcherItemContent = styled.span.withConfig({
  componentId: themeSwitcherClasses['item-content'],
})({});
