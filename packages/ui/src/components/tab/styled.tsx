import { styled } from 'styled-components';
import { Typography } from '@/ui/components/typography';
import { getTabClassName, getTabTextClassName } from './class-names';

// Tab renders plain elements with the classes of `styles.module.scss`. The
// styled parts below are kept for apps that use them directly; they add
// those classes and no rules of their own.

export interface TabStyledProps {
  $active: boolean;
}

/** @deprecated Use `Tab`. */
export const TabStyled: React.FC<
  React.ComponentProps<'button'> & TabStyledProps
> = styled.button.attrs<TabStyledProps>(({ $active }) => ({
  className: getTabClassName($active),
}))``;

export interface TabTextProps {
  $active: boolean;
}

/** @deprecated Use `Tab` with a string child. */
export const TabText = styled(Typography).attrs<TabTextProps>(
  ({ $active }) => ({
    variant: 'body-m-semibold',
    className: getTabTextClassName($active),
  }),
)``;
