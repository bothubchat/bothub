import { styled } from 'styled-components';
import { Typography } from '@/ui/components/typography';
import { ArrowDownIcon } from '@/ui/icons/arrow-down';
import {
  accordionClasses,
  getAccordionArrowClassName,
  getAccordionBodyClassName,
  getAccordionContentClassName,
  getAccordionHeadClassName,
  getAccordionTextClassName,
} from './class-names';

// Accordion renders plain elements with the classes of `styles.module.scss`.
// The parts below are kept for apps that build their own accordion from them
// (open state of their own) and select them in styled components
// (`${AccordionHead}`): they add the classes of the module and no rules of
// their own, and their component id is the class of the part, so a
// `${AccordionHead}` selector matches the head of an Accordion too. Called
// without a template literal, so that babel-plugin-styled-components doesn't
// replace the ids.

type IsOpenProps = {
  $isOpen: boolean;
};

type VariantProps = {
  $isDefaultVariant: boolean;
};

export const AccordionStyled = styled.div
  .attrs({ className: accordionClasses.root })
  .withConfig({ componentId: accordionClasses.root })({});

export const AccordionHead = styled.div
  .attrs<IsOpenProps & VariantProps>(({ $isOpen, $isDefaultVariant }) => ({
    className: getAccordionHeadClassName({
      open: $isOpen,
      defaultVariant: $isDefaultVariant,
    }),
  }))
  .withConfig({ componentId: accordionClasses.head })({});

export const AccordionLabel = styled(Typography)
  .attrs({ variant: 'body-m-semibold', className: accordionClasses.label })
  .withConfig({ componentId: accordionClasses.label })({});

export const AccordionArrow = styled(ArrowDownIcon)
  .attrs<IsOpenProps>(({ $isOpen }) => ({
    size: 24,
    className: getAccordionArrowClassName($isOpen),
  }))
  .withConfig({ componentId: accordionClasses.arrow })({});

export const AccordionBody = styled.div
  .attrs<IsOpenProps & VariantProps>(({ $isOpen, $isDefaultVariant }) => ({
    className: getAccordionBodyClassName({
      open: $isOpen,
      defaultVariant: $isDefaultVariant,
    }),
  }))
  .withConfig({ componentId: accordionClasses.body })({});

export const AccordionBodyContent = styled.div
  .attrs<IsOpenProps>(({ $isOpen }) => ({
    className: getAccordionContentClassName($isOpen),
  }))
  .withConfig({ componentId: accordionClasses.content })({});

/** @deprecated Use `Accordion` with a string child. */
export const AccordionText = styled(Typography).attrs<IsOpenProps>(
  ({ $isOpen }) => ({
    variant: 'body-m-regular',
    component: 'p',
    className: getAccordionTextClassName($isOpen),
  }),
)``;
