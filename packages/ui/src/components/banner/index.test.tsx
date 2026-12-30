import { describe, test, expect, afterEach } from 'vitest';
import { cleanup, screen } from '@testing-library/react';
import { customRender } from '@/ui/tests';
import { AdaptiveOptions } from '@/ui/tests/adaptive';
import {
  compileComponentStyles,
  getAdaptiveRules,
  readRules,
} from '@/ui/tests/compiled-styles';
import {
  BannerMiniBlackFriday,
  BlackFridayBanner,
  BothubAppBanner,
  BothubAppBannerMini,
} from '.';

afterEach(() => {
  cleanup();
});

// The rules of each width, by class.
const blackFridayRanges: Record<string, AdaptiveOptions> = {
  dashboard: {
    variant: 'dashboard',
    desktop: 'height: 374px;',
    tablet: 'height: 306px;',
    mobile: 'align-items: flex-start; padding: 40px 34px;',
  },
  main: {
    variant: 'main',
    tablet: 'padding: 28px 40px;',
    mobile:
      'gap: 10px; height: 300px; align-items: flex-start; padding: 32px 34px;',
  },
  'background-text-dashboard': {
    variant: 'dashboard',
    desktop: 'top: 42px;',
    tablet: 'top: 49px; font-size: 143px; line-height: 104px;',
    mobile: 'display: none;',
  },
  'background-text-main': {
    variant: 'main',
    tablet: 'top: -2px; font-size: 143px; line-height: 104px;',
    mobile: 'display: none;',
  },
  'wave-dashboard': {
    variant: 'dashboard',
    mobile: 'height: 100%; display: block;',
  },
  'wave-main': {
    variant: 'main',
    mobile: 'display: block;',
  },
  'background-dashboard-desktop': {
    variant: 'dashboard',
    desktop: 'display: block; right: clamp(-13.75rem, -80rem + 100vw, 0rem);',
  },
  'background-dashboard-tablet': {
    variant: 'dashboard',
    tablet:
      'right: clamp(-18.75rem, -53.125rem + 100vw, 0rem); display: block;',
  },
  'background-dashboard-mobile': {
    variant: 'dashboard',
    mobile: 'display: block; top: 75px; right: auto; left: 20px; scale: 1.5;',
  },
  'background-main-desktop': {
    variant: 'main',
    desktop: 'display: block; left: 600px;',
  },
  'background-main-tablet': {
    variant: 'main',
    tablet: 'display: block; left: 450px;',
  },
  'background-main-mobile': {
    variant: 'main',
    mobile:
      'display: block; right: clamp(-7.813rem, -24.554rem + 71.429vw, 0rem);',
  },
  'container-dashboard': {
    variant: 'dashboard',
    merge: true,
    desktop: 'flex-direction: column;',
    tablet: 'gap: 10px;',
  },
  'container-main': {
    variant: 'main',
    tablet: 'flex-direction: column;',
    mobile: 'flex-direction: column-reverse; gap: 10px;',
  },
  'title-dashboard': {
    variant: 'dashboard',
    desktop: 'font-size: 64px; line-height: 60px;',
  },
  'description-dashboard': {
    variant: 'dashboard',
    tablet: 'font-size: 16px; line-height: 20px;',
  },
  'description-main': {
    variant: 'main',
    desktop: 'max-width: 245px;',
    tablet: 'max-width: 171px; font-size: 16px; line-height: 20px;',
  },
};

const blackFridayProps = {
  backgroundText: 'Волна',
  title: 'Скидки',
  text: '-25%',
};

describe('BlackFridayBanner', () => {
  test('the rules of every width are in its media query', async () => {
    const { css, classes } = await compileComponentStyles(
      'banner/black-friday',
    );

    Object.entries(blackFridayRanges).forEach(([name, options]) => {
      // Every media query in the same order, with the same declarations.
      expect(readRules(css, `.${classes[name]}`), name).toEqual(
        getAdaptiveRules(options),
      );
    });
  });

  test('$variant picks the classes of the parts, main without one', () => {
    const { container } = customRender(
      <>
        <BlackFridayBanner
          $variant="dashboard"
          {...blackFridayProps}
        />
        <BlackFridayBanner {...blackFridayProps} />
      </>,
    );
    const [dashboard, main] = Array.from(container.children).slice(0, 2);
    const parts = (root: Element) => {
      const [gradient, backgroundText, wave, ...rest] = Array.from(
        root.children,
      );
      const container = rest.pop()!;
      return { gradient, backgroundText, wave, images: rest, container };
    };

    expect(dashboard.getAttribute('class')).toBe(
      'bh-banner-black-friday bh-banner-black-friday__dashboard',
    );
    expect(main.getAttribute('class')).toBe(
      'bh-banner-black-friday bh-banner-black-friday__main',
    );

    const d = parts(dashboard);
    expect(d.gradient.getAttribute('class')).toBe(
      'bh-banner-black-friday__gradient',
    );
    expect(d.backgroundText.getAttribute('class')).toBe(
      'bh-banner-black-friday__background-text bh-banner-black-friday__background-text-dashboard',
    );
    expect(d.backgroundText).toHaveTextContent('Волна');
    expect(d.wave.tagName).toBe('IMG');
    expect(d.wave.getAttribute('class')).toBe(
      'bh-banner-black-friday__wave bh-banner-black-friday__wave-dashboard',
    );
    expect(d.images.map((image) => image.getAttribute('class'))).toEqual([
      'bh-banner-black-friday__background bh-banner-black-friday__background-dashboard-desktop',
      'bh-banner-black-friday__background bh-banner-black-friday__background-dashboard-tablet',
      'bh-banner-black-friday__background bh-banner-black-friday__background-dashboard-mobile',
    ]);
    d.images.forEach((image) => {
      expect(image.getAttribute('src')).toBeTruthy();
    });
    expect(d.container.getAttribute('class')).toBe(
      'bh-banner-black-friday__container bh-banner-black-friday__container-dashboard',
    );

    const m = parts(main);
    expect(m.images.map((image) => image.getAttribute('class'))).toEqual([
      'bh-banner-black-friday__background bh-banner-black-friday__background-main-desktop',
      'bh-banner-black-friday__background bh-banner-black-friday__background-main-tablet',
      'bh-banner-black-friday__background bh-banner-black-friday__background-main-mobile',
    ]);
    // main/tablet.svg was the dashboard desktop picture.
    expect(m.images[1].getAttribute('src')).toBe(
      d.images[0].getAttribute('src'),
    );

    const [title, description] = screen.getAllByText('Скидки');
    expect(title.tagName).toBe('H3');
    expect(title).toHaveClass(
      'bh-typography__banner-h3-black',
      'bh-banner-black-friday__title',
      'bh-banner-black-friday__title-dashboard',
    );
    expect(description).not.toHaveClass(
      'bh-banner-black-friday__title-dashboard',
    );
    const [text] = screen.getAllByText('-25%');
    expect(text.tagName).toBe('P');
    expect(text).toHaveClass(
      'bh-typography__body-xl-semibold',
      'bh-banner-black-friday__text',
    );
    expect(text.parentElement!.getAttribute('class')).toBe(
      'bh-banner-black-friday__description bh-banner-black-friday__description-dashboard',
    );
  });
  test('another $variant from untyped code renders the base classes', () => {
    const { container } = customRender(
      <BlackFridayBanner
        {...blackFridayProps}
        $variant={'other' as 'main'}
      />,
    );
    const root = container.firstElementChild!;

    expect(root.getAttribute('class')).toBe('bh-banner-black-friday');
    expect(root.querySelectorAll('img')).toHaveLength(1);
    expect(root.lastElementChild!.getAttribute('class')).toBe(
      'bh-banner-black-friday__container',
    );
  });
});

describe('BannerMiniBlackFriday', () => {
  test('renders its parts with classes', () => {
    const { container } = customRender(
      <BannerMiniBlackFriday
        title="Волна скидок"
        text="Только сегодня"
      />,
    );
    const root = container.firstElementChild!;

    expect(root.getAttribute('class')).toBe('bh-banner-black-friday-mini');
    expect(screen.getByAltText('wave')).toHaveClass(
      'bh-banner-black-friday-mini__wave',
    );
    expect(screen.getByAltText('percent')).toHaveClass(
      'bh-banner-black-friday-mini__percent',
    );
    expect(screen.getByText('Волна скидок').tagName).toBe('SPAN');
    expect(screen.getByText('Волна скидок')).toHaveClass(
      'bh-banner-black-friday-mini__title',
    );
    expect(screen.getByText('Только сегодня')).toHaveClass(
      'bh-typography__body-s-regular',
      'bh-banner-black-friday-mini__text',
    );
  });
});

describe('BothubAppBanner', () => {
  test('a link with its parts', () => {
    const { container } = customRender(
      <BothubAppBanner
        href="https://bothub.chat/app"
        title="BotHub"
        description="Все нейросети"
      />,
    );
    const root = container.firstElementChild!;

    expect(root.tagName).toBe('A');
    expect(root).toHaveAttribute('href', 'https://bothub.chat/app');
    expect(root.getAttribute('class')).toBe('bh-banner-bothub-app');
    expect(
      Array.from(root.children).map((child) => child.getAttribute('class')),
    ).toEqual([
      'bh-banner-bothub-app__gradient',
      'bh-banner-bothub-app__background-shadow',
      'bh-banner-bothub-app__background-image',
      'bh-banner-bothub-app__container',
    ]);
    expect(screen.getAllByAltText('phones')).toHaveLength(2);
    expect(screen.getByText('BotHub')).toHaveClass(
      'bh-typography__banner-h3-black',
      'bh-banner-bothub-app__title',
    );
    expect(screen.getByText('Все нейросети')).toHaveClass(
      'bh-typography__body-m-medium',
      'bh-banner-bothub-app__description',
    );
    expect(screen.getByText('BotHub').parentElement).toHaveClass(
      'bh-banner-bothub-app__content',
    );
  });

  test('the hover of the link scales the phones and darkens the gradient', async () => {
    const { css: compiled } = await compileComponentStyles('banner/bothub-app');

    expect(
      readRules(
        compiled,
        '.bh-banner-bothub-app:hover .bh-banner-bothub-app__image',
      ),
    ).toEqual([{ media: '', declarations: [['transform', 'scale(1.05)']] }]);
    expect(
      readRules(
        compiled,
        '.bh-banner-bothub-app:hover .bh-banner-bothub-app__gradient::before',
      ),
    ).toEqual([
      { media: '(max-width: 550px)', declarations: [['opacity', '1']] },
    ]);
    expect(
      readRules(
        compiled,
        '.bh-banner-bothub-app:hover .bh-banner-bothub-app__gradient:after',
      ),
    ).toEqual([{ media: '', declarations: [['opacity', '1']] }]);
  });
});

describe('BothubAppBannerMini', () => {
  test('a link with a New badge', () => {
    const { container } = customRender(
      <BothubAppBannerMini
        href="https://bothub.chat/app"
        title="Скачать"
        text="Для всех платформ"
      />,
    );
    const root = container.firstElementChild!;

    expect(root.tagName).toBe('A');
    expect(root.getAttribute('class')).toBe('bh-banner-bothub-app-mini');
    expect(screen.getByText('New').parentElement).toHaveClass(
      'bh-badge',
      'bh-badge__blue',
      'bh-banner-bothub-app-mini__badge',
    );
    expect(screen.getByText('New').parentElement!.parentElement).toHaveClass(
      'bh-typography__body-l-regular',
      'bh-banner-bothub-app-mini__title',
    );
    expect(screen.getByText('Для всех платформ')).toHaveClass(
      'bh-typography__body-m-medium',
      'bh-banner-bothub-app-mini__text',
    );
  });
});
