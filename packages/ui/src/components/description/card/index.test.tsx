import path from 'path';
import postcss from 'postcss';
import { describe, test, expect, afterEach, vi } from 'vitest';
import { createRef, Profiler } from 'react';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { customRender } from '@/ui/tests';
import {
  DescriptionCard,
  DescriptionCardButton,
  DescriptionCardButtonsWrapper,
  DescriptionCardLiContent,
  DescriptionCardLiStled,
  DescriptionCardText,
  DescriptionCardTitle,
  DescriptionCardUlStyled,
  DescriptionCardVariant,
} from './index';
import classes from './styles.module.scss';

/** The parts of a card: wrappers, content and the content's children. */
const getParts = (container: HTMLElement) => {
  const root = container.firstElementChild as HTMLElement;
  const border = root.firstElementChild as HTMLElement;
  const background = border.firstElementChild as HTMLElement;
  const content = background.lastElementChild as HTMLElement;

  return { root, border, background, content };
};

/** The rules of the compiled module: `<media> <selector>` → declarations. */
const readRules = async (): Promise<[string, string][]> => {
  // eslint-disable-next-line import/no-relative-packages
  const { compileScss } = await import('../../../../build/scss');
  const { css: cssText } = await compileScss(
    path.join(__dirname, 'styles.module.scss'),
    path.resolve(__dirname, '../../..'),
  );
  const rules: [string, string][] = [];
  postcss.parse(cssText).walkRules((rule) => {
    const parent = rule.parent as postcss.AtRule;
    rules.push([
      `${parent.type === 'atrule' ? `${parent.params} ` : ''}${rule.selector}`.replace(
        /\s+/g,
        ' ',
      ),
      (rule.nodes as postcss.Declaration[])
        .map(({ prop, value }) => `${prop}: ${value.replace(/\s+/g, ' ')}`)
        .join('; '),
    ]);
  });
  return rules;
};

describe('DescriptionCard', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  test('tracks the pointer in CSS variables without rerendering', () => {
    const onRender = vi.fn();

    const { container } = customRender(
      <Profiler
        id="card"
        onRender={onRender}
      >
        <DescriptionCard
          title="Title"
          text="Text"
        />
      </Profiler>,
    );

    const card = container.firstElementChild as HTMLElement;
    vi.spyOn(card, 'getBoundingClientRect').mockReturnValue({
      left: 100,
      top: 50,
    } as DOMRect);
    onRender.mockClear();

    fireEvent.mouseMove(card, { clientX: 130, clientY: 70 });

    expect(onRender).not.toHaveBeenCalled();
    expect(card.style.getPropertyValue('--description-card-hover-x')).toBe(
      '30px',
    );
    expect(card.style.getPropertyValue('--description-card-hover-y')).toBe(
      '20px',
    );

    fireEvent.mouseLeave(card);
    expect(card.style.getPropertyValue('--description-card-hover-x')).toBe('');
  });

  test('a variant and a main type are classes of the card and its parts', () => {
    const expected: Record<
      DescriptionCardVariant,
      { root: string[]; content: string; glow: boolean }
    > = {
      main: {
        root: ['bh-description-card__main'],
        content: 'bh-description-card__content-default',
        glow: true,
      },
      secondary: {
        root: ['bh-description-card__secondary'],
        content: 'bh-description-card__content-default',
        glow: true,
      },
      tertiary: {
        root: ['bh-description-card__tertiary'],
        content: 'bh-description-card__content-tertiary',
        glow: false,
      },
      quaternary: {
        root: [],
        content: 'bh-description-card__content-quaternary',
        glow: true,
      },
    };
    Object.entries(expected).forEach(([variant, { root, content, glow }]) => {
      const { container } = customRender(
        <DescriptionCard
          variant={variant as DescriptionCardVariant}
          descriptionCardType="collaborate"
        />,
      );
      const parts = getParts(container);

      expect(parts.root.getAttribute('class')).toBe(
        [
          'bh-description-card',
          ...root,
          ...(variant === 'main'
            ? ['bh-description-card__main-collaborate']
            : []),
        ].join(' '),
      );
      expect(parts.content.getAttribute('class')).toBe(
        `bh-description-card__content ${content}`,
      );
      expect(parts.border).toHaveClass('bh-description-card__border-wrapper');
      expect(
        parts.border.classList.contains(
          'bh-description-card__border-wrapper-glow',
        ),
      ).toBe(glow);
      expect(
        parts.border.classList.contains(
          'bh-description-card__border-wrapper-tertiary',
        ),
      ).toBe(!glow);
      expect(
        parts.background.classList.contains(
          'bh-description-card__background-wrapper-glow',
        ),
      ).toBe(glow);
      // No inline backgrounds: the classes paint them.
      expect(parts.border).not.toHaveAttribute('style');
      expect(parts.background).not.toHaveAttribute('style');
      cleanup();
    });

    const { container } = customRender(
      <DescriptionCard descriptionCardType="products" />,
    );
    expect(getParts(container).root).toHaveClass(
      'bh-description-card__main-products',
    );
  });

  test('string title and text are Typography with the part classes', () => {
    customRender(
      <DescriptionCard
        title="Title"
        text="Text"
      />,
    );

    expect(screen.getByText('Title').tagName).toBe('H3');
    expect(screen.getByText('Title')).toHaveClass(
      'bh-typography__body-xl-semibold',
      'bh-description-card__title',
    );
    expect(screen.getByText('Text').tagName).toBe('P');
    expect(screen.getByText('Text')).toHaveClass(
      'bh-typography__body-m-regular',
      'bh-description-card__text',
    );
    cleanup();

    const { container } = customRender(
      <DescriptionCard
        variant="tertiary"
        icon={<i data-testid="icon" />}
        title="Title"
        text="Text"
      />,
    );
    const { background, content } = getParts(container);

    expect(background.firstElementChild?.getAttribute('class')).toBe(
      'bh-description-card__background bh-description-card__background-tertiary',
    );
    expect(content.firstElementChild).toBe(screen.getByTestId('icon'));
    expect(screen.getByText('Title')).toHaveClass(
      'bh-typography__body-m-semibold',
      'bh-description-card__tertiary-title',
    );
    expect(screen.getByText('Text')).toHaveClass(
      'bh-description-card__tertiary-text',
    );
  });

  test('nodes and children are rendered in the content as they are', () => {
    const { container } = customRender(
      <DescriptionCard
        title={<DescriptionCardTitle>Title</DescriptionCardTitle>}
        text={<DescriptionCardText>Text</DescriptionCardText>}
      >
        <DescriptionCardButtonsWrapper>buttons</DescriptionCardButtonsWrapper>
      </DescriptionCard>,
    );
    const { content } = getParts(container);
    const [title, text, buttons] = Array.from(content.children);

    expect(title).toHaveClass('bh-description-card__title');
    expect(text).toHaveClass('bh-description-card__text');
    expect(buttons).toHaveClass('bh-description-card__buttons');
  });

  test('passes className, style, ref, DOM props and handlers to the card', () => {
    const ref = createRef<HTMLDivElement>();
    const onMouseMove = vi.fn();
    const { container } = customRender(
      <DescriptionCard
        ref={ref}
        className="custom"
        id="card"
        style={{ height: 100 }}
        onMouseMove={onMouseMove}
        $descriptionCardType="products"
      />,
    );
    const { root } = getParts(container);

    fireEvent.mouseMove(root);
    expect(onMouseMove).toHaveBeenCalledTimes(1);
    expect(ref.current).toBe(root);
    expect(root).toHaveClass('bh-description-card', 'custom');
    expect(root).toHaveAttribute('id', 'card');
    expect(root.style.height).toBe('100px');
    expect(root).not.toHaveAttribute('$descriptionCardType');
    expect(root).not.toHaveClass('bh-description-card__main-products');
  });

  test('`as` changes the element', () => {
    const { container } = customRender(
      <DescriptionCard
        {...{ as: 'section' }}
        variant="secondary"
        title="Title"
      />,
    );
    const { root } = getParts(container);

    expect(root.tagName).toBe('SECTION');
    expect(root).not.toHaveAttribute('as');
    expect(root).toHaveClass(
      'bh-description-card',
      'bh-description-card__secondary',
    );
  });

  test('the parts for the content of a card', () => {
    const { container } = customRender(
      <DescriptionCard
        title={<DescriptionCardTitle>Title</DescriptionCardTitle>}
      >
        <DescriptionCardUlStyled>
          <DescriptionCardLiStled>
            <DescriptionCardLiContent>item</DescriptionCardLiContent>
          </DescriptionCardLiStled>
        </DescriptionCardUlStyled>
        <DescriptionCardButtonsWrapper>
          <DescriptionCardButton
            component="a"
            href="/link"
          >
            Link
          </DescriptionCardButton>
        </DescriptionCardButtonsWrapper>
      </DescriptionCard>,
    );
    const [title, list, buttons] = Array.from(
      getParts(container).content.children,
    );
    const item = list.firstElementChild!;

    expect(title.tagName).toBe('H3');
    expect(title).toHaveClass(
      'bh-description-card__title',
      'bh-typography__body-xl-semibold',
    );
    expect(list.outerHTML).toMatch(/^<ul class="bh-description-card__list">/);
    expect(item.outerHTML).toMatch(
      /^<li class="bh-description-card__list-item">/,
    );
    expect(item.firstElementChild).toHaveClass('bh-typography__body-m-medium');
    expect(buttons.className).toBe('bh-description-card__buttons');
    expect(buttons.firstElementChild!.tagName).toBe('A');
    expect(buttons.firstElementChild).toHaveClass('bh-button');
    expect(buttons.firstElementChild).toHaveAttribute('href', '/link');
  });

  test('the heights of a main card win over those without a type', async () => {
    const rules = await readRules();
    const heights = rules
      .filter(([, declarations]) => declarations.startsWith('height:'))
      .map(([selector, declarations]) => [
        selector,
        declarations.replace(/calc\(.*\* (\d+px)\)/, '$1'),
      ]);

    expect(heights).toEqual([
      ['.bh-description-card__main', 'height: 476px'],
      ['(max-width: 550px) .bh-description-card__main', 'height: 528px'],
      ['.bh-description-card__main-collaborate', 'height: 498px'],
      [
        '(max-width: 1600px) .bh-description-card__main-collaborate',
        'height: 565px',
      ],
      [
        '(max-width: 912px) .bh-description-card__main-collaborate',
        'height: 603px',
      ],
      [
        '(max-width: 550px) .bh-description-card__main-collaborate',
        'height: 628px',
      ],
      [
        '(max-width: 1100px) .bh-description-card__main-products',
        'height: 603px',
      ],
      [
        '(max-width: 550px) .bh-description-card__main-products',
        'height: 528px',
      ],
    ]);
  });

  test('the parts of a main card keep the specificity of the component selectors', async () => {
    const rules = new Map(await readRules());

    expect(
      rules.get(
        '.bh-description-card__main .bh-description-card__content > .bh-description-card__title',
      ),
    ).toBe('text-align: center');
    expect(
      rules.get(
        '.bh-description-card__main .bh-description-card__content > .bh-description-card__buttons',
      ),
    ).toMatch(/^margin: auto 0; margin-top: calc\(/);
    expect(
      rules.get(
        '(max-width: 550px) .bh-description-card__secondary .bh-description-card__background',
      ),
    ).toBe('background-size: cover');
    expect(rules.get('.bh-description-card__border-wrapper-glow')).toBe(
      'background: radial-gradient(100% 100% at var(--description-card-hover-x, 0px) var(--description-card-hover-y, 0px), var(--bothub-colors-accent-primary), rgba(0, 0, 0, 0))',
    );
    expect(Object.keys(classes)).toContain('background-wrapper-glow');
  });
});
