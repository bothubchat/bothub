import path from 'path';
import postcss from 'postcss';
import { describe, test, expect, afterEach } from 'vitest';
import { cleanup, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import {
  css,
  ServerStyleSheet,
  styled,
  ThemeProvider,
} from 'styled-components';
import { customRender } from '@/ui/tests';
import { adaptive, AdaptiveOptions } from '@/ui/adaptive';
import { standardDark, withThemeCssVariablesFlag } from '@/ui/theme';
import { scaleValue } from '@/ui/styles/scale/static';
import {
  BannerMiniBlackFriday,
  BlackFridayBanner,
  BothubAppBanner,
  BothubAppBannerMini,
} from '.';
// The build pipeline of the package, the one Storybook and Vitest run too.
// eslint-disable-next-line import/no-relative-packages
import { compileScss } from '../../../build/scss';

const srcPath = path.resolve(__dirname, '../..');

afterEach(() => {
  cleanup();
});

interface Rule {
  media: string;
  declarations: [string, string][];
}

// `(min-width:1061px)` and `(min-width: 1061px)` are the same query: stylis
// drops the space.
const normalizeMedia = (media: string): string =>
  media.replace(/\s*:\s*/g, ': ').replace(/\s+/g, ' ');

/** The rules of `selector`, in order, with the media query of each. */
const readRules = (cssText: string, selector: string): Rule[] => {
  const rules: Rule[] = [];
  postcss.parse(cssText).walkRules(selector, (rule) => {
    const parent = rule.parent as postcss.AtRule | postcss.Root;
    rules.push({
      media: parent.type === 'atrule' ? normalizeMedia(parent.params) : '',
      declarations: (rule.nodes ?? [])
        .filter((node): node is postcss.Declaration => node.type === 'decl')
        .map(({ prop, value }) => [prop, value]),
    });
  });
  return rules;
};

// A theme whose colors are the CSS variables the SCSS modules read.
const theme = withThemeCssVariablesFlag(standardDark);

/** The CSS `adaptive(options)` renders, scaled like the package build. */
const renderAdaptive = (options: AdaptiveOptions): Rule[] => {
  const Probe = styled.div.withConfig({ componentId: 'probe' })`
    ${adaptive(options)}
  `;
  const sheet = new ServerStyleSheet();
  try {
    const html = renderToString(
      sheet.collectStyles(
        <ThemeProvider theme={theme}>
          <Probe />
        </ThemeProvider>,
      ),
    );
    const className = /class="probe ([^"]+)"/.exec(html)?.[1];
    const cssText = sheet.getStyleTags().replace(/<style[^>]*>|<\/style>/g, '');

    return readRules(cssText, `.${className}`)
      .map(({ media, declarations }) => ({
        media,
        declarations: declarations.map(([prop, value]): [string, string] => [
          prop,
          scaleValue(prop, value),
        ]),
      }))
      .filter(({ declarations }) => declarations.length > 0);
  } finally {
    sheet.seal();
  }
};

// The adaptive() calls of the former styled parts of BlackFridayBanner, as
// they were written, by the class that has them now.
const blackFridayAdaptiveCalls: Record<string, AdaptiveOptions> = {
  dashboard: {
    variant: 'dashboard',
    desktop: css`
      height: 374px;
    `,
    tablet: css`
      height: 306px;
    `,
    mobile: css`
      align-items: flex-start;
      padding: 40px 34px;
    `,
  },
  main: {
    variant: 'main',
    tablet: css`
      padding: 28px 40px;
    `,
    mobile: css`
      gap: 10px;
      height: 300px;
      align-items: flex-start;
      padding: 32px 34px;
    `,
  },
  'background-text-dashboard': {
    variant: 'dashboard',
    desktop: css`
      top: 42px;
    `,
    tablet: css`
      top: 49px;
      font-size: 143px;
      line-height: 104px;
    `,
    mobile: css`
      display: none;
    `,
  },
  'background-text-main': {
    variant: 'main',
    tablet: css`
      top: -2px;
      font-size: 143px;
      line-height: 104px;
    `,
    mobile: css`
      display: none;
    `,
  },
  'wave-dashboard': {
    variant: 'dashboard',
    mobile: css`
      height: 100%;
      display: block;
    `,
  },
  'wave-main': {
    variant: 'main',
    mobile: css`
      display: block;
    `,
  },
  'background-dashboard-desktop': {
    variant: 'dashboard',
    desktop: css`
      display: block;
      right: clamp(-13.75rem, -80rem + 100vw, 0rem);
    `,
  },
  'background-dashboard-tablet': {
    variant: 'dashboard',
    tablet: css`
      right: clamp(-18.75rem, -53.125rem + 100vw, 0rem);
      display: block;
    `,
  },
  'background-dashboard-mobile': {
    variant: 'dashboard',
    mobile: css`
      display: block;
      top: 75px;
      right: auto;
      left: 20px;
      scale: 1.5;
    `,
  },
  'background-main-desktop': {
    variant: 'main',
    desktop: css`
      display: block;
      left: 600px;
    `,
  },
  'background-main-tablet': {
    variant: 'main',
    tablet: css`
      display: block;
      left: 450px;
    `,
  },
  'background-main-mobile': {
    variant: 'main',
    mobile: css`
      display: block;
      right: clamp(-7.813rem, -24.554rem + 71.429vw, 0rem);
    `,
  },
  'container-dashboard': {
    variant: 'dashboard',
    merge: true,
    desktop: css`
      flex-direction: column;
    `,
    tablet: css`
      gap: 10px;
    `,
  },
  'container-main': {
    variant: 'main',
    tablet: css`
      flex-direction: column;
    `,
    mobile: css`
      flex-direction: column-reverse;
      gap: 10px;
    `,
  },
  'title-dashboard': {
    variant: 'dashboard',
    desktop: css`
      font-size: 64px;
      line-height: 60px;
    `,
  },
  'description-dashboard': {
    variant: 'dashboard',
    tablet: css`
      font-size: 16px;
      line-height: 20px;
    `,
  },
  'description-main': {
    variant: 'main',
    desktop: css`
      max-width: 245px;
    `,
    tablet: css`
      max-width: 171px;
      font-size: 16px;
      line-height: 20px;
    `,
  },
};

const blackFridayProps = {
  backgroundText: 'Волна',
  title: 'Скидки',
  text: '-25%',
};

describe('BlackFridayBanner', () => {
  test('the media queries and their rules are those adaptive() rendered', async () => {
    const { css: compiled, classes } = await compileScss(
      path.join(srcPath, 'components/banner/black-friday/styles.module.scss'),
      srcPath,
    );

    Object.entries(blackFridayAdaptiveCalls).forEach(([name, options]) => {
      const former = renderAdaptive(options);
      const rules = readRules(compiled, `.${classes[name]}`);

      expect(former.length, name).toBeGreaterThan(0);
      // Every media query in the same order, with the same declarations.
      expect(
        rules.filter(({ media }) => media !== ''),
        name,
      ).toEqual(former.filter(({ media }) => media !== ''));
      // `merge: true` renders the desktop style without a query, in the
      // class's own rule.
      expect(
        rules.filter(({ media }) => media === ''),
        name,
      ).toEqual(former.filter(({ media }) => media === ''));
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
    const { css: compiled } = await compileScss(
      path.join(srcPath, 'components/banner/bothub-app/styles.module.scss'),
      srcPath,
    );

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

describe('banners', () => {
  test('render no styled-components CSS of their own', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(
          <ThemeProvider theme={standardDark}>
            <BlackFridayBanner
              $variant="dashboard"
              {...blackFridayProps}
            />
            <BlackFridayBanner {...blackFridayProps} />
            <BannerMiniBlackFriday
              title="title"
              text="text"
            />
            <BothubAppBanner
              href="#"
              title="title"
              description="description"
            />
            <BothubAppBannerMini
              href="#"
              title="title"
              text="text"
            />
          </ThemeProvider>,
        ),
      );

      expect(html).toContain('bh-banner-black-friday__container');
      expect(html).toContain('bh-banner-bothub-app-mini__badge');
      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
