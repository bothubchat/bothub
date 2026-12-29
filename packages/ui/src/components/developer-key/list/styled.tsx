import { styled } from 'styled-components';
import { Typography } from '@/ui/components/typography';
import { Button } from '@/ui/components/button';
import { Plus2Icon } from '@/ui/icons/plus-2';
import { GearIcon } from '@/ui/icons/gear';
import classes from './styles.module.scss';

// DeveloperKeys renders plain elements with the classes of
// `styles.module.scss`. The styled parts below are kept for code that uses
// them directly: they add those classes and no rules of their own, and the
// component id of a part with rules is its class, so `${DeveloperKeysIcon}`
// in a styled component still selects the icon of DeveloperKeys. Called
// without a template literal, so that babel-plugin-styled-components doesn't
// replace the ids. None of them is used by the apps.

/** @deprecated Use `DeveloperKeys`. */
export const DeveloperKeysStyled = styled.div
  .attrs({ className: classes.root })
  .withConfig({ componentId: classes.root })({});

/** @deprecated Use `DeveloperKeys` with `title`. */
export const DeveloperKeysHeader = styled.div
  .attrs({ className: classes.header })
  .withConfig({ componentId: classes.header })({});

/** @deprecated Use `DeveloperKeys` with `title`. */
export const DeveloperKeysTitle = styled(Typography).attrs({
  component: 'h3',
  variant: 'h2',
})``;

/** @deprecated Use `DeveloperKeys` with `title`. */
export const DeveloperKeysIcon = styled(GearIcon)
  .attrs({ size: 50, className: classes.icon })
  .withConfig({ componentId: classes.icon })({});

/** @deprecated Use `DeveloperKeys` with children. */
export const DeveloperKeyList = styled.div
  .attrs({ className: classes.items })
  .withConfig({ componentId: classes.items })({});

/** @deprecated Use `DeveloperKeys` with `add`. */
export const DeveloperKeysButtons = styled.div
  .attrs({ className: classes.buttons })
  .withConfig({ componentId: classes.buttons })({});

/** The button for the `add` slot of DeveloperKeys. */
export const AddDeveloperKeyButton = styled(Button).attrs({
  size: 'md',
  startIcon: <Plus2Icon />,
  iconSize: 18,
})``;
