import React from 'react';
import path from 'path';
import postcss from 'postcss';
import { describe, test, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { customRender } from '@/ui/tests';
import {
  PresetCard,
  PresetCardDeleteAction,
  PresetCardEditAction,
  PresetCardFavoriteAction,
  Presets,
} from '.';
import classes from './card/styles.module.scss';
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
    rule.walkDecls(({ prop, value, important }) => {
      rules[key] = {
        ...rules[key],
        [prop]: important ? `${value} !important` : value,
      };
    });
  });
  return rules;
};

const getParts = (root: Element) => {
  const content = root.firstElementChild as HTMLElement;
  const [line, main] = Array.from(content.children) as HTMLElement[];
  const top = main.firstElementChild as HTMLElement;
  const nameActions = top.firstElementChild as HTMLElement;

  return { root: root as HTMLElement, content, line, main, top, nameActions };
};

const actions = (
  <div data-testid="actions">
    <PresetCardFavoriteAction />
    <PresetCardEditAction />
    <PresetCardDeleteAction />
  </div>
);

describe('PresetCard', () => {
  test('the classes are those of the SCSS module', () => {
    expect(classes).toEqual({
      root: 'bh-preset-card',
      progress: 'bh-preset-card__progress',
      content: 'bh-preset-card__content',
      line: 'bh-preset-card__line',
      'line-skeleton': 'bh-preset-card__line-skeleton',
      main: 'bh-preset-card__main',
      top: 'bh-preset-card__top',
      'name-actions': 'bh-preset-card__name-actions',
      description: 'bh-preset-card__description',
      'description-skeleton': 'bh-preset-card__description-skeleton',
      categories: 'bh-preset-card__categories',
      category: 'bh-preset-card__category',
    });
    expect(listClasses).toEqual({
      root: 'bh-preset-list',
      list: 'bh-preset-list__list',
      end: 'bh-preset-list__end',
    });
  });

  test('skeleton and loading are classes of the root', () => {
    const cases: [boolean, boolean, string][] = [
      [false, false, 'bh-preset-card'],
      [false, true, 'bh-preset-card bh-preset-card__progress'],
      [true, false, 'bh-preset-card bh-preset-card__progress'],
    ];

    cases.forEach(([skeleton, loading, className]) => {
      const { container } = customRender(
        <PresetCard
          name="Пресет"
          skeleton={skeleton}
          loading={loading}
        />,
      );

      expect(container.firstElementChild!.getAttribute('class')).toBe(
        className,
      );
      cleanup();
    });
  });

  test('the line takes `color` through a custom property', () => {
    const { container } = customRender(
      <>
        <PresetCard name="Цвет" />
        <PresetCard
          name="Цвет"
          color="#F29C1C"
        />
      </>,
    );
    const [plain, colored] = Array.from(container.children)
      .slice(0, 2)
      .map(getParts);

    expect(plain.line.getAttribute('class')).toBe('bh-preset-card__line');
    expect(plain.line.getAttribute('style')).toBeNull();
    expect(
      colored.line.style.getPropertyValue('--bothub-preset-card-color'),
    ).toBe('#F29C1C');
  });

  test('the line has the accent color without `color`', async () => {
    const rules = await readRules('card/styles.module.scss');

    expect(rules['.bh-preset-card__line']).toMatchObject({
      background:
        'var(--bothub-preset-card-color, var(--bothub-colors-accent-primary))',
    });
  });

  test('a skeleton renders skeletons in place of the content', () => {
    const { container } = customRender(
      <PresetCard
        skeleton
        actions={actions}
        categories
      />,
    );
    const parts = getParts(container.firstElementChild!);

    expect(parts.line).toHaveClass(
      'bh-skeleton',
      'bh-skeleton__rectangular',
      'bh-preset-card__line',
      'bh-preset-card__line-skeleton',
    );
    expect(parts.top.children[1]).toHaveClass(
      'bh-typography__body-m-regular',
      'bh-preset-card__description',
      'bh-preset-card__description-skeleton',
    );
    expect(
      container.querySelectorAll(
        '.bh-preset-card__categories > .bh-badge.bh-badge__blue.bh-badge__skeleton.bh-preset-card__category',
      ),
    ).toHaveLength(3);
    expect(screen.getByTestId('actions')).toBeInTheDocument();
  });

  test('long names and descriptions are cut, with a tooltip', () => {
    const name = 'Н'.repeat(90);
    const description = 'О'.repeat(130);
    customRender(
      <PresetCard
        name={name}
        description={description}
      />,
    );
    const nameElement = screen.getByText(`${'Н'.repeat(84)}...`);
    const descriptionElement = screen.getByText(`${'О'.repeat(128)}...`);

    expect(nameElement).toHaveClass('bh-typography__body-m-semibold');
    expect(descriptionElement).toHaveClass(
      'bh-typography__body-m-regular',
      'bh-preset-card__description',
    );

    fireEvent.mouseEnter(nameElement);
    expect(screen.getByRole('tooltip')).toHaveTextContent(name);
  });

  test('loading replaces the actions with a loader', () => {
    const { container } = customRender(
      <PresetCard
        name="Пресет"
        actions={actions}
        loading
      />,
    );
    const { nameActions } = getParts(container.firstElementChild!);

    expect(screen.queryByTestId('actions')).toBeNull();
    expect(nameActions.lastElementChild!.tagName).toBe('svg');
    expect(nameActions.lastElementChild).toHaveClass('bh-icon__size-18');
  });

  test('passes className and onClick to the root', () => {
    const onClick = vi.fn();
    const { container } = customRender(
      <PresetCard
        name="Пресет"
        className="custom"
        onClick={onClick}
      />,
    );
    const root = container.firstElementChild!;

    fireEvent.click(root);

    expect(root).toHaveClass('bh-preset-card', 'custom');
    expect(root.getAttribute('class')!.endsWith(' custom')).toBe(true);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test('the actions are text buttons with an icon', () => {
    const onClick = vi.fn();
    customRender(
      <PresetCardFavoriteAction
        iconFill="#FFA500"
        onClick={onClick}
      />,
    );
    const button = screen.getByRole('button');

    fireEvent.click(button);

    expect(button).toHaveClass('bh-button__text', 'bh-button__text-icon');
    expect(button.querySelector('svg')).toHaveClass('bh-icon__size-18');
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe('Presets', () => {
  test('passes className, style, ref, DOM props and endRef through', () => {
    const ref = React.createRef<HTMLDivElement>();
    const endRef = React.createRef<HTMLDivElement>();
    const { container } = customRender(
      <Presets
        ref={ref}
        endRef={endRef}
        className="custom"
        style={{ opacity: 0.5 }}
        id="presets"
      >
        <span>card</span>
      </Presets>,
    );
    const root = container.firstElementChild as HTMLElement;

    expect(ref.current).toBe(root);
    expect(root.getAttribute('class')).toBe('bh-preset-list custom');
    expect(root.style.opacity).toBe('0.5');
    expect(root).toHaveAttribute('id', 'presets');
    expect(root.children[0]).toHaveClass('bh-preset-list__list');
    expect(root.children[0]).toHaveTextContent('card');
    expect(endRef.current).toBe(root.children[1]);
    expect(endRef.current).toHaveClass('bh-preset-list__end');
  });
});
