import React from 'react';
import { Radio } from '@/ui/components/radio';
import { Typography } from '@/ui/components/typography';
import { Badge } from '@/ui/components/badge';
import { StarUnfilledIcon } from '@/ui/icons/star-unfilled';
import { TariffType } from './types';
import {
  getTariffCardClassName,
  getTariffCardContentClassName,
  getTariffCardLabelClassName,
  getTariffCardRootClassName,
  tariffCardClasses as classes,
} from './class-names';

type TariffCardCommonProps = {
  label: string;
  variant: TariffType;
  description?: string;
  extraText: string;
  currency: string;
  price: string;
  discount?: string;
  caps: string;
  popularText?: string;
  onClick?: (e: React.MouseEvent) => void;
};

type TariffCardRadioProps = TariffCardCommonProps & {
  control?: 'radio';
  selected?: boolean;
  button?: never;
};

type TariffCardButtonProps = TariffCardCommonProps & {
  control: 'button';
  button: React.ReactNode;
  selected?: never;
};

type TariffCardProps = TariffCardRadioProps | TariffCardButtonProps;

type TariffCardEnterpriseProps = {
  label: string;
  variant: 'ENTERPRISE';
  description?: string;
  extraText: string;
  button: React.ReactNode;
};

// A click on the button of a button card doesn't reach the card.
const stopPropagation = (event: React.MouseEvent) => event.stopPropagation();

/** A tariff to choose. Styled with an SCSS module. */
export const TariffCard: React.FC<
  TariffCardProps | TariffCardEnterpriseProps
> = (props) => {
  const handleClick = (e: React.MouseEvent) => {
    if (props.variant !== 'ENTERPRISE') {
      e.preventDefault();
      props.onClick?.(e);
    }
  };

  const control =
    props.variant === 'ENTERPRISE' ? 'button' : (props.control ?? 'radio');
  const selected =
    props.variant !== 'ENTERPRISE' && control === 'radio' && !!props.selected;
  const popular = props.variant === 'PREMIUM' && !!props.popularText;

  return (
    <div
      className={getTariffCardRootClassName(props.variant, popular)}
      data-test={props.variant}
    >
      {props.variant === 'PREMIUM' && !!props.popularText && (
        <div className={classes['popular-container']}>
          <StarUnfilledIcon
            fill="#fff"
            size={16}
            className={classes.star}
          />
          <Typography
            variant="body-s-medium"
            component="p"
            className={classes['popular-text']}
          >
            {props.popularText}
          </Typography>
        </div>
      )}
      <div className={classes.background}>
        <div
          className={getTariffCardClassName({
            variant: props.variant,
            active: selected,
            clickable:
              props.variant !== 'ENTERPRISE' &&
              (control === 'radio' || !!props.onClick),
          })}
          onClick={handleClick}
        >
          <div
            className={getTariffCardContentClassName(
              props.variant === 'ENTERPRISE' || control === 'button',
            )}
          >
            {props.variant !== 'ENTERPRISE' && control === 'radio' && (
              <Radio checked={selected} />
            )}
            <div>
              <Typography
                variant="body-xl-semibold"
                component="h3"
                className={getTariffCardLabelClassName(props.variant)}
              >
                {props.label}
              </Typography>
              <div className={classes['caps-container']}>
                <Typography variant="body-s-medium">
                  {props.extraText}
                </Typography>
                {props.variant !== 'ENTERPRISE' && (
                  <Badge color="blue">{`${props.caps} Caps`}</Badge>
                )}
              </div>
            </div>
            {props.variant !== 'ENTERPRISE' && (
              <div className={classes['price-container']}>
                <Typography
                  variant="body-xxl-semibold"
                  component="span"
                >
                  {props.price}{' '}
                </Typography>
                <Typography
                  variant="body-l-semibold"
                  component="span"
                >
                  {props.currency}
                </Typography>
              </div>
            )}
            {props.variant === 'ENTERPRISE' && (
              <div className={classes['enterprise-button-container']}>
                {props.button}
              </div>
            )}
          </div>
          <Typography
            variant="body-m-medium"
            component="p"
            className={classes.description}
          >
            {props.description}
          </Typography>
          {props.variant !== 'ENTERPRISE' && props.control === 'button' && (
            <div
              className={classes['button-container']}
              onClick={stopPropagation}
            >
              {props.button}
            </div>
          )}
          {props.variant !== 'ENTERPRISE' && props.discount && (
            <Typography
              variant="body-s-medium"
              component="p"
              className={classes.discount}
            >
              {props.discount}
            </Typography>
          )}
        </div>
      </div>
    </div>
  );
};

export { TariffCardEnterpriseButton, TariffCardArrow } from './styled';
export { type TariffType };
