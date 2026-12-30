import { part } from '@/ui/utils/part';
import { ButtonSize, ButtonVariant } from './types';
import { getButtonTextClassName } from './class-names';

export interface ButtonTextProps {
  $variant: ButtonVariant;
  $size: ButtonSize;
  $disabled: boolean;
}

/** The label of a button, for children that aren't a plain string. */
export const ButtonText = part('span')<ButtonTextProps>(
  ({ $variant, $size, $disabled }) => ({
    className: getButtonTextClassName($variant, $size, $disabled),
  }),
);
