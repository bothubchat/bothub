import { Typography } from '@/ui/components/typography';
import { part } from '@/ui/utils/part';
import { tooltipClasses } from './class-names';

/** The text of a tooltip label, a Typography `body-s-medium`. */
export const TooltipLabel = part(Typography)({
  variant: 'body-s-medium',
  className: tooltipClasses.label,
});

/** Bold text in a tooltip label, a Typography `body-s-semibold`. */
export const TooltipLabelBold = part(Typography)({
  variant: 'body-s-semibold',
  className: tooltipClasses['label-bold'],
});
