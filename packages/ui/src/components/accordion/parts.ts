import { Typography } from '@/ui/components/typography';
import { ArrowDownIcon } from '@/ui/icons/arrow-down';
import { part } from '@/ui/utils/part';
import {
  accordionClasses,
  getAccordionArrowClassName,
  getAccordionBodyClassName,
  getAccordionContentClassName,
  getAccordionHeadClassName,
} from './class-names';

// The parts of an accordion whose open state is kept elsewhere.

type IsOpenProps = {
  $isOpen: boolean;
};

type VariantProps = {
  $isDefaultVariant: boolean;
};

export const AccordionStyled = part('div')({
  className: accordionClasses.root,
});

export const AccordionHead = part('div')<IsOpenProps & VariantProps>(
  ({ $isOpen, $isDefaultVariant }) => ({
    className: getAccordionHeadClassName({
      open: $isOpen,
      defaultVariant: $isDefaultVariant,
    }),
  }),
);

export const AccordionLabel = part(Typography)({
  variant: 'body-m-semibold',
  className: accordionClasses.label,
});

/** Always 24px. */
export const AccordionArrow = part(ArrowDownIcon)<IsOpenProps>(
  ({ $isOpen }) => ({
    size: 24,
    className: getAccordionArrowClassName($isOpen),
  }),
);

export const AccordionBody = part('div')<IsOpenProps & VariantProps>(
  ({ $isOpen, $isDefaultVariant }) => ({
    className: getAccordionBodyClassName({
      open: $isOpen,
      defaultVariant: $isDefaultVariant,
    }),
  }),
);

export const AccordionBodyContent = part('div')<IsOpenProps>(({ $isOpen }) => ({
  className: getAccordionContentClassName($isOpen),
}));
