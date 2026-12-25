import postcss from 'postcss';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { customRender, TestProvider } from '@/ui/tests';
import { getStyledCss } from '@/ui/tests/styled-css';
import { standardDark, Theme, ThemeProvider, THEMES } from '@/ui/theme';
import { ThemeSchemes, ThemeSchemesProps } from './index';
import classes from './styles.module.scss';
import sectionClasses from './section/styles.module.scss';
import { ThemeButton, ThemeButtonProps } from './theme-button';
import { getPreviewStyle } from './theme-button/preview-style';
import buttonClasses from './theme-button/styles.module.scss';

const customColorsArray: ThemeSchemesProps['customColorsArray'] = [
  { dark: THEMES.rose.dark.colors, light: THEMES.rose.light.colors },
  { dark: THEMES.lake.dark.colors, light: THEMES.lake.light.colors },
];

const renderSchemes = (props: Partial<ThemeSchemesProps> = {}) =>
  customRender(
    <ThemeSchemes
      customTitle="Custom"
      standardTitle="Standard"
      colorfulTitle="Colorful"
      activeScheme="iris"
      customColorsArray={customColorsArray}
      customThemeIndex={1}
      {...props}
    />,
  );

const getActive = (container: HTMLElement) =>
  [
    ...container.querySelectorAll('.bh-theme-schemes-theme-button__outline'),
  ].flatMap((outline, index) =>
    outline.matches('.bh-theme-schemes-theme-button__outline-active')
      ? [index]
      : [],
  );

describe('ThemeSchemes', () => {
  afterEach(() => {
    cleanup();
  });

  test('renders the classes of the SCSS modules', () => {
    expect(classes).toEqual({
      root: 'bh-theme-schemes',
      'add-button': 'bh-theme-schemes__add-button',
    });
    expect(sectionClasses).toEqual({
      root: 'bh-theme-schemes-section',
      buttons: 'bh-theme-schemes-section__buttons',
    });

    const onAddTheme = vi.fn();
    const { container } = renderSchemes({ onAddTheme });
    const root = container.querySelector('.bh-theme-schemes')!;
    const sections = [...root.children];

    expect(root.className).toBe('bh-theme-schemes');
    expect(sections.map(({ className }) => className)).toEqual(
      Array(3).fill('bh-theme-schemes-section'),
    );
    sections.forEach((section) => {
      expect(section.children[0]).toHaveClass('bh-radio');
      expect(section.children[1].className).toBe(
        'bh-theme-schemes-section__buttons',
      );
    });
    // After the themes of the user; as before, a button without a type.
    const add = sections[0].children[1].lastElementChild!;
    expect(add.tagName).toBe('BUTTON');
    expect(add.className).toBe('bh-theme-schemes__add-button');
    expect(add).not.toHaveAttribute('type');
    expect(add.querySelector('svg')).not.toBeNull();
    fireEvent.click(add);
    expect(onAddTheme).toHaveBeenCalledTimes(1);
  });

  test('a click selects a scheme, activeScheme does too', () => {
    const onClick = vi.fn();
    const onCustomClick = vi.fn();
    const props = { onClick, onCustomClick };
    const { container, rerender } = renderSchemes(props);
    const getButtons = () =>
      container.querySelectorAll('.bh-theme-schemes-theme-button__button');

    // Two themes of the user, standard, strawberry, …, iris, peony.
    expect(getButtons()).toHaveLength(15);
    expect(getActive(container)).toEqual([13]);
    fireEvent.click(getButtons()[2]);
    expect(onClick).toHaveBeenCalledExactlyOnceWith('standard');
    expect(getActive(container)).toEqual([2]);
    fireEvent.click(getButtons()[0]);
    expect(onCustomClick).toHaveBeenCalledExactlyOnceWith(0);
    // customThemeIndex is the parent's.
    expect(getActive(container)).toEqual([1]);

    rerender(
      <TestProvider>
        <ThemeSchemes
          activeScheme="peony"
          customColorsArray={customColorsArray}
          customThemeIndex={1}
          {...props}
        />
      </TestProvider>,
    );
    expect(getActive(container)).toEqual([14]);
  });

  test('renders no styled-components CSS', () => {
    expect(
      getStyledCss(
        <ThemeSchemes
          activeScheme="custom"
          customColorsArray={customColorsArray}
          customThemeIndex={0}
        />,
      ),
    ).toBe('');
  });
});

describe('ThemeButton', () => {
  afterEach(() => {
    cleanup();
  });

  const renderButton = (props: Partial<ThemeButtonProps> = {}) => {
    const { container } = customRender(
      <ThemeButton
        theme={THEMES.strawberry.light}
        onClick={() => {}}
        {...props}
      />,
    );
    return {
      container,
      root: container.querySelector<HTMLElement>(
        '.bh-theme-schemes-theme-button',
      )!,
    };
  };

  /** `scope` sets every variable a preview reads to its value in `theme`. */
  const expectColorsOf = (scope: HTMLElement, theme: Theme) => {
    const style = getPreviewStyle(theme);

    expect(Object.keys(style).length).toBeGreaterThan(5);
    Object.entries(style).forEach(([name, value]) =>
      expect(scope.style.getPropertyValue(name), name).toBe(value),
    );
    expect(
      scope.style.getPropertyValue('--bothub-colors-gray-scale-gray2'),
    ).toBe(theme.colors.grayScale.gray2);
  };

  test('renders the classes of the SCSS module', () => {
    expect(Object.keys(buttonClasses)).toEqual([
      'root',
      'outline',
      'outline-active',
      'outline-inactive',
      'button',
      'icon',
      'actions',
    ]);

    const { root } = renderButton({ hasActions: true });
    const [outline, actions] = root.children;
    const [button] = outline.children;

    expect(root.className).toBe('bh-theme-schemes-theme-button');
    expect(outline.className).toBe(
      'bh-theme-schemes-theme-button__outline bh-theme-schemes-theme-button__outline-inactive',
    );
    expect(button.tagName).toBe('BUTTON');
    expect(button.className).toBe('bh-theme-schemes-theme-button__button');
    expect(button).not.toHaveAttribute('type');
    expect(button.firstElementChild!.className).toBe(
      'bh-theme-schemes-theme-button__icon',
    );
    expect(actions.className).toBe('bh-theme-schemes-theme-button__actions');
    expect([...actions.children].map(({ tagName }) => tagName)).toEqual([
      'BUTTON',
      'BUTTON',
    ]);
    [...actions.children].forEach((action) =>
      expect(action).toHaveClass('bh-button__text', 'bh-button__text-icon'),
    );
    cleanup();

    const active = renderButton({ active: true }).root;
    expect(active.children).toHaveLength(1);
    expect(active.firstElementChild!.className).toBe(
      'bh-theme-schemes-theme-button__outline bh-theme-schemes-theme-button__outline-active',
    );
  });

  test('has the colors of the previewed theme, whatever the current one is', () => {
    const { container, root } = renderButton();

    // Set on the root itself: no wrapper in the flex row of a section.
    expect(root.parentElement).toBe(container);
    expectColorsOf(root, THEMES.strawberry.light);
    expect(root.querySelector('svg')!.style.color).toBe(
      'var(--bothub-tokens-accent-adaptive)',
    );
  });

  test('a theme of the user: the tokens come from its own colors', () => {
    const { colors } = THEMES.strawberry.light;
    const { root } = renderButton({ theme: { colors, mode: 'light' } });

    // The current theme (standard) with these colors, not the custom scheme.
    expect(
      root.style.getPropertyValue('--bothub-tokens-theme-button-background'),
    ).toBe(colors.base.black);
    expect(root.style.getPropertyValue('--bothub-tokens-accent-adaptive')).toBe(
      colors.accent.primary,
    );
  });

  const openTooltips = (root: HTMLElement) =>
    ['Edit', 'Delete'].map((label, index) => {
      fireEvent.mouseEnter(root.querySelectorAll('.bh-button')[index]);
      return screen.getByText(label).closest<HTMLElement>('[role="tooltip"]')!;
    });
  const withActions = {
    hasActions: true,
    editTooltipText: 'Edit',
    resetTooltipText: 'Delete',
  };

  test('so do the tooltips of its actions, in the portal', () => {
    const { root } = renderButton(withActions);

    openTooltips(root).forEach((tooltip) => {
      const scope = tooltip.parentElement!;

      expect(root.contains(tooltip)).toBe(false);
      expect(scope).toHaveAttribute('data-bothub-theme');
      expect(scope.style.display).toBe('contents');
      expectColorsOf(scope, THEMES.strawberry.light);
    });
  });

  test('inside a nested theme its tooltips keep the other variables of it', () => {
    const { container } = customRender(
      <ThemeProvider
        scheme="rose"
        mode="light"
      >
        <ThemeButton
          theme={THEMES.strawberry.dark}
          onClick={() => {}}
          {...withActions}
        />
      </ThemeProvider>,
    );
    const [tooltip] = openTooltips(
      container.querySelector('.bh-theme-schemes-theme-button')!,
    );
    const scope = tooltip.parentElement!;

    expectColorsOf(scope, THEMES.strawberry.dark);
    expect(
      scope.style.getPropertyValue('--bothub-tokens-surface-elevated'),
    ).toBe(THEMES.rose.light.tokens.surfaceElevated);
  });

  test('sets every variable the CSS of the preview reads, and no other', () => {
    const active = renderButton({ active: true }).root;
    const { root } = renderButton(withActions);
    const elements = [active, root, ...openTooltips(root)].flatMap(
      (element) => [element, ...element.querySelectorAll('*')],
    );
    const classNames = new Set(
      elements.flatMap((element) => [...element.classList]),
    );
    const used = new Set<string>();
    const collect = (value: string) =>
      [
        ...value.matchAll(
          /var\((--bothub-(?:colors|default-colors|tokens)-[\w-]+)/g,
        ),
      ].forEach(([, name]) => used.add(name));

    // The rules of the package that match an element in any state.
    document.querySelectorAll('style').forEach(({ textContent }) =>
      postcss.parse(textContent ?? '').walkRules((rule) => {
        const selectors = rule.selectors
          .map((selector) =>
            selector.replace(/::?[a-z-]+(\([^)]*\))?/g, '').trim(),
          )
          // Of the preview: jsdom can't parse some of the others.
          .filter((selector) => {
            const names = selector.match(/\.bh-[\w-]+/g) ?? [];
            return (
              names.length > 0 &&
              names.every((name) => classNames.has(name.slice(1)))
            );
          });
        if (
          selectors.some((selector) =>
            elements.some((element) => element.matches(selector)),
          )
        ) {
          rule.walkDecls(({ value }) => collect(value));
        }
      }),
    );
    // And the colors in attributes: the fill of an icon and of the arrow.
    elements.forEach((element) => {
      collect(element.getAttribute('fill') ?? '');
      collect((element as HTMLElement).style.color);
    });

    expect([...used].sort()).toEqual(
      Object.keys(getPreviewStyle(standardDark)).sort(),
    );
  });

  test('calls its handlers', () => {
    const onClick = vi.fn();
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    const { root } = renderButton({
      hasActions: true,
      onClick,
      onEdit,
      onDelete,
    });

    root.querySelectorAll('button').forEach((button) => {
      fireEvent.click(button);
    });
    [onClick, onEdit, onDelete].forEach((handler) =>
      expect(handler).toHaveBeenCalledTimes(1),
    );
  });
});
