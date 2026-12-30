import { ArrowNarrowRightIcon } from '@/ui/icons/arrow-narrow-right';
import { part } from '@/ui/utils/part';
import { tariffCardClasses } from './class-names';

/** An arrow up and to the right, for the `button` of an ENTERPRISE card. */
export const TariffCardArrow = part(ArrowNarrowRightIcon)({
  className: tariffCardClasses.arrow,
});
