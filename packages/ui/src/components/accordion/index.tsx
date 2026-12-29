import React, { useCallback, useId, useState } from 'react';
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

export interface AccordionProps extends React.ComponentProps<'div'> {
  label: string | React.ReactNode;
  variant?: 'with-icon' | 'default';
  fullWidth?: boolean;
}

// What a styled() wrapper passes on besides the div props: with
// `forwardedAs` it picks the element as `as`, like it did when Accordion
// rendered a styled component; `theme` never reached the DOM.
type AccordionRootProps = React.ComponentProps<'div'> & {
  as?: React.ElementType;
  theme?: unknown;
};

export const Accordion: React.FC<AccordionProps> = ({
  label,
  children,
  variant = 'default',
  // The accordion is always full width; don't pass the prop to the DOM
  fullWidth: _,
  className,
  ...props
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const bodyId = useId();

  const toggle = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        toggle();
      }
    },
    [toggle],
  );

  const { as: Component = 'div', ...rootProps }: AccordionRootProps = props;
  delete rootProps.theme;
  const state = { open: isOpen, defaultVariant: variant === 'default' };

  return (
    <Component
      {...rootProps}
      className={
        className
          ? `${accordionClasses.root} ${className}`
          : accordionClasses.root
      }
    >
      <div
        className={getAccordionHeadClassName(state)}
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        aria-controls={bodyId}
        onClick={toggle}
        onKeyDown={handleKeyDown}
      >
        <Typography
          variant="body-m-semibold"
          className={accordionClasses.label}
        >
          {label}
        </Typography>
        <ArrowDownIcon
          size={24}
          className={getAccordionArrowClassName(isOpen)}
        />
      </div>

      <div
        id={bodyId}
        className={getAccordionBodyClassName(state)}
        inert={!isOpen}
      >
        <div className={getAccordionContentClassName(isOpen)}>
          {typeof children === 'string' ? (
            <Typography
              variant="body-m-regular"
              component="p"
              className={getAccordionTextClassName(isOpen)}
            >
              {children}
            </Typography>
          ) : (
            children
          )}
        </div>
      </div>
    </Component>
  );
};

export * from './styled';
