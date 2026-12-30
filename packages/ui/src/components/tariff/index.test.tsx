import React from 'react';
import path from 'path';
import postcss from 'postcss';
import { describe, test, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { customRender } from '@/ui/tests';
import { Button } from '@/ui/components/button';
import {
  TariffCard,
  TariffCardArrow,
  TariffList,
  UserTariff,
  UserTariffBadge,
} from '.';
import badgeClasses from './badge/styles.module.scss';
import cardClasses from './card/styles.module.scss';
import listClasses from './list/styles.module.scss';

afterEach(() => {
  cleanup();
});

/** The declarations of every rule of a compiled module, by media and selector. */
const readRules = async (
  module: string,
): Promise<Record<string, Record<string, string>>> => {
  const { compileScss } = await import('../../../build/scss');
  const { css: cssText } = await compileScss(
    path.join(__dirname, module),
    path.resolve(__dirname, '../..'),
  );
  const rules: Record<string, Record<string, string>> = {};
  postcss.parse(cssText).walkRules((rule) => {
    const parent = rule.parent as postcss.AtRule | postcss.Root;
    const selector = rule.selectors.join(', ');
    const key =
      parent.type === 'atrule'
        ? `@media ${parent.params} ${selector}`
        : selector;
    rule.walkDecls(({ prop, value }) => {
      rules[key] = { ...rules[key], [prop]: value };
    });
  });
  return rules;
};

const description = 'Хватит, чтобы написать роман';

describe('UserTariffBadge', () => {
  test('the tariff and skeleton are classes', () => {
    const cases: [UserTariff | undefined, boolean, string[]][] = [
      ['FREE', false, ['bh-tariff-badge', 'bh-tariff-badge__free']],
      ['BASIC', false, ['bh-tariff-badge', 'bh-tariff-badge__basic']],
      ['PREMIUM', false, ['bh-tariff-badge', 'bh-tariff-badge__premium']],
      ['ELITE', false, ['bh-tariff-badge', 'bh-tariff-badge__elite']],
      ['DELUXE', false, ['bh-tariff-badge', 'bh-tariff-badge__deluxe']],
      [undefined, false, ['bh-tariff-badge']],
      [undefined, true, ['bh-tariff-badge', 'bh-tariff-badge__skeleton']],
      // A skeleton has no tariff class: its padding and background win.
      ['BASIC', true, ['bh-tariff-badge', 'bh-tariff-badge__skeleton']],
    ];

    cases.forEach(([tariff, skeleton, classNames]) => {
      const { container } = customRender(
        <UserTariffBadge
          tariff={tariff}
          skeleton={skeleton}
        />,
      );

      expect(container.firstElementChild!.getAttribute('class')).toBe(
        classNames.join(' '),
      );
      cleanup();
    });
  });

  test('renders the tariff as a Typography, a skeleton without it', () => {
    const { container, getByText } = customRender(
      <>
        <UserTariffBadge tariff="PREMIUM" />
        <UserTariffBadge skeleton />
        <UserTariffBadge
          skeleton
          tariff="BASIC"
        />
      </>,
    );
    const [premium, skeleton, basicSkeleton] = Array.from(
      container.children,
    ).slice(0, 3);

    expect(getByText('premium')).toHaveClass(
      'bh-typography__body-m-medium',
      'bh-tariff-badge__text',
    );
    expect(premium.querySelector('.bh-skeleton')).toBeNull();
    expect(skeleton.querySelector('.bh-skeleton')).toHaveClass(
      'bh-tariff-badge__placeholder',
    );
    // An empty text next to the skeleton.
    expect(skeleton.querySelector('.bh-tariff-badge__text')).not.toBeNull();
    expect(basicSkeleton.querySelector('.bh-tariff-badge__text')).toBeNull();
  });

  test('passes className, style, ref, DOM props and mouse handlers through', () => {
    const ref = React.createRef<HTMLDivElement>();
    const onMouseEnter = vi.fn();
    const { container } = customRender(
      <UserTariffBadge
        ref={ref}
        tariff="BASIC"
        className="custom"
        style={{ marginLeft: 20 }}
        id="badge"
        onMouseEnter={onMouseEnter}
      />,
    );
    const element = container.firstElementChild as HTMLElement;

    fireEvent.mouseEnter(element);

    expect(ref.current).toBe(element);
    expect(element.getAttribute('class')).toBe(
      'bh-tariff-badge bh-tariff-badge__basic custom',
    );
    expect(element.style.marginLeft).toBe('20px');
    expect(element).toHaveAttribute('id', 'badge');
    expect(onMouseEnter).toHaveBeenCalledTimes(1);
  });

  test('the rules of the tariffs and of a skeleton', async () => {
    const rules = await readRules('badge/styles.module.scss');

    // `#00000000`, as Sass writes it.
    expect(rules['.bh-tariff-badge__free']).toEqual({
      padding: '0px',
      background: 'rgba(0, 0, 0, 0)',
    });
    expect(
      rules[
        '.bh-tariff-badge__deluxe, .bh-tariff-badge__elite, .bh-tariff-badge__premium'
      ],
    ).toEqual({ background: 'var(--bothub-colors-premium-gradient)' });
    expect(rules['.bh-tariff-badge__skeleton']).toMatchObject({
      background: 'var(--bothub-colors-gray-scale-gray2)',
      cursor: 'progress',
    });
  });
});

describe('TariffCard', () => {
  const renderCard = (props: React.ComponentProps<typeof TariffCard>) => {
    const { container } = customRender(<TariffCard {...props} />);
    const root = container.firstElementChild as HTMLElement;
    const card = root.lastElementChild!.firstElementChild as HTMLElement;

    return { root, card, content: card.firstElementChild as HTMLElement };
  };

  const common = {
    label: 'Basic',
    price: '3 900',
    caps: '9 500 000',
    currency: '₽',
    extraText: 'Вы получаете',
    description,
  };

  test('the variant, popular text and state are classes', () => {
    const premium = renderCard({
      ...common,
      variant: 'PREMIUM',
      popularText: 'Самый популярный',
      selected: true,
    });

    expect(premium.root.getAttribute('class')).toBe(
      'bh-tariff-card bh-tariff-card__premium bh-tariff-card__popular',
    );
    expect(premium.root).toHaveAttribute('data-test', 'PREMIUM');
    expect(premium.card.getAttribute('class')).toBe(
      'bh-tariff-card__card bh-tariff-card__clickable bh-tariff-card__active',
    );
    expect(premium.content.getAttribute('class')).toBe(
      'bh-tariff-card__content',
    );
    expect(screen.getByText('Самый популярный')).toHaveClass(
      'bh-typography__body-s-medium',
      'bh-tariff-card__popular-text',
    );
    expect(
      premium.root.querySelector('.bh-tariff-card__popular-container svg'),
    ).toHaveClass('bh-icon', 'bh-tariff-card__star');
    expect(screen.getByText('Basic')).toHaveClass(
      'bh-typography__body-xl-semibold',
      'bh-tariff-card__label',
      'bh-tariff-card__label-premium',
    );
    cleanup();

    const basic = renderCard({ ...common, variant: 'BASIC' });

    expect(basic.root.getAttribute('class')).toBe(
      'bh-tariff-card bh-tariff-card__basic',
    );
    expect(basic.card.getAttribute('class')).toBe(
      'bh-tariff-card__card bh-tariff-card__clickable bh-tariff-card__hoverable',
    );
    expect(basic.root.querySelector('input[type="radio"]')).not.toBeNull();
    cleanup();

    const free = renderCard({
      ...common,
      variant: 'FREE',
      control: 'button',
      button: <Button>Купить</Button>,
    });

    // A button card without onClick isn't clickable.
    expect(free.card.getAttribute('class')).toBe(
      'bh-tariff-card__card bh-tariff-card__hoverable',
    );
    expect(free.content).toHaveClass('bh-tariff-card__content-without-radio');
    expect(free.root.querySelector('input[type="radio"]')).toBeNull();
    expect(screen.getByText('Basic')).toHaveClass('bh-tariff-card__label');
    expect(screen.getByText('Basic')).not.toHaveClass(
      'bh-tariff-card__label-free',
    );
    cleanup();

    const enterprise = renderCard({
      label: 'Enterprise',
      variant: 'ENTERPRISE',
      extraText: 'Давайте обсудим!',
      description,
      button: <Button>Обсудить</Button>,
    });

    expect(enterprise.root.getAttribute('class')).toBe(
      'bh-tariff-card bh-tariff-card__enterprise',
    );
    expect(enterprise.card.getAttribute('class')).toBe('bh-tariff-card__card');
    expect(enterprise.content).toHaveClass(
      'bh-tariff-card__content-without-radio',
    );
    expect(
      enterprise.root.querySelector(
        '.bh-tariff-card__enterprise-button-container',
      ),
    ).toHaveTextContent('Обсудить');
  });

  test('the parts are Typography, Badge and the discount', () => {
    renderCard({ ...common, variant: 'ELITE', discount: '-10%' });

    expect(screen.getByText(description)).toHaveClass(
      'bh-typography__body-m-medium',
      'bh-tariff-card__description',
    );
    expect(screen.getByText(description).tagName).toBe('P');
    expect(screen.getByText('-10%')).toHaveClass('bh-tariff-card__discount');
    expect(screen.getByText('9 500 000 Caps').parentElement).toHaveClass(
      'bh-badge',
      'bh-badge__info',
    );
    expect(screen.getByText('9 500 000 Caps').parentElement).toHaveAttribute(
      'color',
      'blue',
    );
    expect(screen.getByText('₽')).toHaveClass('bh-typography__body-l-semibold');
  });

  test('a click on the card calls onClick, not one on its button', () => {
    const onClick = vi.fn();
    const onButtonClick = vi.fn();
    const { card } = renderCard({
      ...common,
      variant: 'DELUXE',
      control: 'button',
      button: <Button onClick={onButtonClick}>Купить</Button>,
      onClick,
    });

    fireEvent.click(screen.getByText('Купить'));
    expect(onButtonClick).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
    expect(screen.getByText('Купить').closest('div')).toHaveClass(
      'bh-tariff-card__button-container',
    );

    fireEvent.click(card);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test('the button container shows on hover and focus-within', async () => {
    const rules = await readRules('card/styles.module.scss');

    expect(
      rules[
        '.bh-tariff-card__card:hover .bh-tariff-card__button-container, .bh-tariff-card__card:focus-within .bh-tariff-card__button-container'
      ],
    ).toEqual({
      opacity: '1',
      'pointer-events': 'auto',
      transform: 'translateY(0)',
    });
    expect(
      rules['@media (hover: none) .bh-tariff-card__button-container'],
    ).toEqual({ display: 'none' });
    expect(rules['.bh-tariff-card__hoverable:hover']).toEqual({
      background: 'var(--bothub-tokens-accent-primary-alpha20)',
    });
    expect(rules['.bh-tariff-card__basic']).toEqual({ 'grid-area': 'BASIC' });
  });
});

describe('TariffList', () => {
  test('is a form with the grid class', () => {
    const { container } = customRender(<TariffList>cards</TariffList>);

    expect(container.firstElementChild!.tagName).toBe('FORM');
    expect(container.firstElementChild!.getAttribute('class')).toBe(
      'bh-tariff-list',
    );
    expect(listClasses).toEqual({ root: 'bh-tariff-list' });
  });
});

describe('TariffCardArrow', () => {
  test('is an icon with its class, for a Button with the enterprise class', () => {
    // Like client and nextjs-client.
    customRender(
      <Button
        component="button"
        variant="primary-transparent"
        className={cardClasses['enterprise-button']}
        endIcon={
          <TariffCardArrow
            fill="#fff"
            className="custom"
          />
        }
      >
        Обсудить
      </Button>,
    );
    const button = screen.getByText('Обсудить').closest('button')!;

    expect(button).toHaveClass('bh-tariff-card__enterprise-button');
    expect(button.querySelector('svg')).toHaveClass(
      'bh-icon',
      'bh-tariff-card__arrow',
      'custom',
    );
  });

  test('the classes are those of the SCSS modules', () => {
    expect(badgeClasses.root).toBe('bh-tariff-badge');
    expect(cardClasses['enterprise-button']).toBe(
      'bh-tariff-card__enterprise-button',
    );
    expect(cardClasses.arrow).toBe('bh-tariff-card__arrow');
  });
});
