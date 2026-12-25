import React from 'react';
import path from 'path';
import postcss from 'postcss';
import { describe, test, expect, afterEach, beforeAll, vi } from 'vitest';
import { cleanup, fireEvent } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import {
  ServerStyleSheet,
  styled,
  ThemeProvider as StyledThemeProvider,
} from 'styled-components';
import { customRender } from '@/ui/tests';
import { standardDark } from '@/ui/theme';
import { Gpt35Icon } from '@/ui/icons';
import {
  SelectField,
  SelectFieldArrow,
  SelectFieldClearButton,
  SelectFieldErrorText,
  SelectFieldInput,
  SelectFieldInputLeftSide,
  SelectFieldLabel,
  SelectFieldPlaceholder,
  SelectFieldSearchIcon,
  SelectFieldSkeleton,
  SelectFieldStyled,
  SelectFieldValueColor,
} from './index';
import classes from './styles.module.scss';

// SSR without the root ThemeProvider, whose global style is styled-components
// CSS of its own.
const renderStyles = (ui: React.ReactElement) => {
  const sheet = new ServerStyleSheet();
  try {
    const html = renderToString(
      sheet.collectStyles(
        <StyledThemeProvider theme={standardDark}>{ui}</StyledThemeProvider>,
      ),
    );
    return { html, css: sheet.getStyleTags() };
  } finally {
    sheet.seal();
  }
};

/** Selector → declarations of every rule of a module, in order. */
const readRules = async (file: string): Promise<[string, string][]> => {
  // eslint-disable-next-line import/no-relative-packages
  const { compileScss } = await import('../../../build/scss');
  const { css } = await compileScss(file, path.resolve(__dirname, '../..'));
  const rules: [string, string][] = [];
  postcss.parse(css).walkRules((rule) => {
    rules.push([
      rule.selector.replace(/\s+/g, ' '),
      rule.nodes
        .map((node) =>
          node.type === 'decl' ? `${node.prop}:${node.value}` : '',
        )
        .join(';'),
    ]);
  });
  return rules;
};

const indexOf = (rules: [string, string][], selector: string): number =>
  rules.findIndex(([ruleSelector]) => ruleSelector === selector);

const data = ['React', 'Vue', 'Svelte'];

const getTrigger = (container: HTMLElement) =>
  container.querySelector('[data-test="trigger"]') as HTMLElement;

describe('SelectField classes', () => {
  beforeAll(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}

        unobserve() {}

        disconnect() {}
      },
    );
  });

  afterEach(() => {
    cleanup();
  });

  test('the classes are those of the SCSS module', () => {
    expect(classes.root).toBe('bh-select-field');
    expect(classes.input).toBe('bh-select-field__input');
    expect(classes['input-open']).toBe('bh-select-field__input-open');
    expect(classes['clear-button']).toBe('bh-select-field__clear-button');
  });

  test('renders plain elements with the module classes', () => {
    const { container, getByText } = customRender(
      <SelectField
        dataTest="trigger"
        label="Label"
        placeholder="Placeholder"
        error="Error"
        data={data}
      />,
    );
    const root = container.firstElementChild as HTMLElement;
    const trigger = getTrigger(container);
    const [leftSide, rightSide] = Array.from(trigger.children);

    expect(root.tagName).toBe('DIV');
    expect(root.getAttribute('class')).toBe(
      'bh-select-field bh-select-field__limited-width',
    );
    expect(getByText('Label')).toHaveClass(
      'bh-typography',
      'bh-typography__input-sm',
      'bh-select-field__label',
    );
    expect(trigger.getAttribute('class')).toBe(
      'bh-select-field__input bh-select-field__input-error',
    );
    expect(leftSide.getAttribute('class')).toBe(
      'bh-select-field__input-side bh-select-field__input-left-side',
    );
    expect(rightSide.getAttribute('class')).toBe('bh-select-field__input-side');
    expect(getByText('Placeholder')).toHaveClass(
      'bh-typography__input-sm',
      'bh-select-field__placeholder',
    );
    expect(rightSide.querySelector('svg')).toHaveClass(
      'bh-icon',
      'bh-icon__size-16',
      'bh-select-field__arrow',
    );
    expect(getByText('Error')).toHaveClass(
      'bh-typography__input-sm',
      'bh-select-field__error-text',
    );
    // No styled-components class anywhere.
    expect(container.innerHTML).not.toMatch(/\bsc-/);
  });

  test('props of the field are modifier classes', () => {
    const { container } = customRender(
      <>
        <SelectField
          dataTest="trigger"
          fullWidth
          disabled
          blur
          loading
          data={data}
          className="custom"
        />
        <SelectField
          dataTest="multiple"
          multiple
          value={['React', 'Vue']}
          data={data}
        />
        <SelectField
          skeleton
          blur
          label="Label"
        />
      </>,
    );
    const [first, second, third] = Array.from(container.children);

    expect(first.getAttribute('class')).toBe(
      'bh-select-field bh-select-field__disabled custom',
    );
    expect(first).not.toHaveClass('bh-select-field__limited-width');
    expect(getTrigger(container).getAttribute('class')).toBe(
      [
        'bh-select-field__input',
        'bh-select-field__input-blur',
        'bh-select-field__input-disabled',
        'bh-select-field__input-loading',
      ].join(' '),
    );
    expect(
      second.querySelector('[data-test="multiple"]')!.getAttribute('class'),
    ).toBe('bh-select-field__input bh-select-field__input-multiple');
    expect(
      second.querySelector('.bh-select-field__values > div')!.className,
    ).toBe('bh-select-field__value-list');
    const chips = Array.from(
      second.querySelector('.bh-select-field__value-list')!.children,
    );
    expect(chips).toHaveLength(2);
    chips.forEach((chip) => expect(chip).toHaveClass('bh-chip'));

    const skeletonTrigger = third.children[1];
    expect(skeletonTrigger.getAttribute('class')).toBe(
      [
        'bh-select-field__input',
        'bh-select-field__input-skeleton',
        'bh-select-field__input-blur',
      ].join(' '),
    );
    expect(skeletonTrigger.firstElementChild).toHaveClass(
      'bh-skeleton',
      'bh-select-field__skeleton',
    );
    expect(third.firstElementChild).toHaveClass('bh-select-field__label');
    expect(third.firstElementChild!.querySelector('.bh-skeleton')).not.toBe(
      null,
    );
  });

  test('opening sets the open classes of the trigger, the placeholder and the arrow', () => {
    const { container, getByText } = customRender(
      <SelectField
        dataTest="trigger"
        placeholder="Placeholder"
        data={data}
      />,
    );
    const trigger = getTrigger(container);

    fireEvent.click(trigger);

    expect(trigger).toHaveClass('bh-select-field__input-open');
    expect(getByText('Placeholder')).toHaveClass(
      'bh-select-field__placeholder-open',
    );
    expect(trigger.querySelector('svg:last-child')).toHaveClass(
      'bh-select-field__arrow-open',
    );

    fireEvent.click(trigger);

    expect(trigger).not.toHaveClass('bh-select-field__input-open');
  });

  test('the clear button is a text Button with the clear button class', () => {
    const { container } = customRender(
      <SelectField
        dataTest="trigger"
        clearable
        value="React"
        data={data}
      />,
    );
    const button = getTrigger(container).querySelector('button')!;

    expect(button).toHaveClass(
      'bh-button',
      'bh-button__text',
      'bh-select-field__clear-button',
    );
    expect(button.querySelector('svg')).toHaveClass('bh-icon__size-12');
  });

  test('the native input, the search icon and its focus class', () => {
    const { container } = customRender(
      <>
        <SelectField
          dataTest="trigger"
          enableInput
          inputType="search"
          placeholder="Search"
          disabled
        />
        <SelectField
          dataTest="simple"
          enableInput
          inputType="search"
          searchSampleIcon
        />
      </>,
    );
    const input = getTrigger(container).querySelector('input')!;
    const icon = getTrigger(container).querySelector('svg')!;

    expect(input.getAttribute('class')).toBe('bh-select-field__input-native');
    expect(input).toBeDisabled();
    expect(icon.getAttribute('class')).toContain(
      'bh-select-field__search-icon',
    );
    expect(icon).not.toHaveClass('bh-select-field__search-icon-focus');

    fireEvent.focus(input);
    expect(icon).toHaveClass('bh-select-field__search-icon-focus');
    fireEvent.blur(input);
    expect(icon).not.toHaveClass('bh-select-field__search-icon-focus');

    expect(
      container
        .querySelector('[data-test="simple"] svg')!
        .getAttribute('class'),
    ).toContain('bh-select-field__search-icon');
  });

  test('the color of a value is a custom property, with no class per color', () => {
    const { container, getByText } = customRender(
      <SelectField
        dataTest="trigger"
        value={{ color: '#123456', value: 'Blue', label: 'Blue label' }}
      />,
    );
    const color = container.querySelector('.bh-select-field__value-color')!;

    expect(color.getAttribute('class')).toBe('bh-select-field__value-color');
    expect(color.getAttribute('style')).toBe(
      '--bothub-select-field-value-color: #123456;',
    );
    expect(getByText('Blue label')).toHaveClass(
      'bh-select-field__color-value-text',
    );
    expect(color.parentElement!.getAttribute('class')).toBe(
      'bh-select-field__value',
    );
  });

  test('a styled() wrapper adds its class to the root', () => {
    const Wrapper = styled(SelectField)`
      width: auto;
      ${SelectFieldInput} {
        padding: 11px 16px;
      }
    `;
    const { html, css } = renderStyles(
      <Wrapper
        dataTest="trigger"
        data={data}
      />,
    );

    expect(html).toMatch(
      /class="bh-select-field bh-select-field__limited-width sc-/,
    );
    // `${SelectFieldInput}` selects the trigger of every SelectField
    expect(css).toMatch(/\.bh-select-field__input\s*\{padding:11px 16px;\}/);
  });

  test('renders no styled-components CSS', () => {
    const { css } = renderStyles(
      <>
        <SelectField
          label="Label"
          placeholder="Placeholder"
          error="Error"
          data={data}
          search
          tabs={undefined}
        />
        <SelectField
          clearable
          loading
          value={{ icon: <Gpt35Icon />, value: 'gpt', label: 'ChatGPT' }}
        />
        <SelectField
          multiple
          value={['React']}
        />
        <SelectField
          enableInput
          inputType="search"
          inputValue="Query"
        />
        <SelectField skeleton />
      </>,
    );

    expect(css).toBe('');
  });
});

describe('SelectField legacy parts', () => {
  afterEach(() => {
    cleanup();
  });

  test('their component ids are the classes SelectField renders', () => {
    expect(String(SelectFieldInput)).toBe('.bh-select-field__input');
    expect(String(SelectFieldLabel)).toBe('.bh-select-field__label');
    expect(String(SelectFieldStyled)).toBe('.bh-select-field');
    expect(String(SelectFieldClearButton)).toBe(
      '.bh-select-field__clear-button',
    );
  });

  test('map their props to the classes', () => {
    const { container } = customRender(
      <>
        <SelectFieldStyled
          $fullWidth={false}
          $disabled
        />
        <SelectFieldInput
          $open
          $error={false}
          $disabled={false}
          $skeleton={false}
          $blur
          $loading={false}
          $multiple={false}
        />
        <SelectFieldInputLeftSide />
        <SelectFieldSearchIcon $focus />
        <SelectFieldPlaceholder $open>Placeholder</SelectFieldPlaceholder>
        <SelectFieldArrow $isOpen />
        <SelectFieldValueColor
          $color="red"
          style={{ margin: 2 }}
        />
        <SelectFieldErrorText>Error</SelectFieldErrorText>
        <SelectFieldSkeleton />
      </>,
    );
    const [
      root,
      input,
      leftSide,
      searchIcon,
      placeholder,
      arrow,
      color,
      errorText,
      skeleton,
    ] = Array.from(container.children);

    expect(root).toHaveClass(
      'bh-select-field',
      'bh-select-field__limited-width',
      'bh-select-field__disabled',
    );
    expect(input).toHaveClass(
      'bh-select-field__input',
      'bh-select-field__input-blur',
      'bh-select-field__input-open',
    );
    expect(input).not.toHaveClass('bh-select-field__input-error');
    expect(leftSide).toHaveClass(
      'bh-select-field__input-side',
      'bh-select-field__input-left-side',
    );
    expect(searchIcon).toHaveClass(
      'bh-icon__size-16',
      'bh-select-field__search-icon',
      'bh-select-field__search-icon-focus',
    );
    expect(placeholder).toHaveClass(
      'bh-typography__input-sm',
      'bh-select-field__placeholder-open',
    );
    expect(arrow).toHaveClass(
      'bh-icon__size-16',
      'bh-select-field__arrow-open',
    );
    expect(color).toHaveClass('bh-select-field__value-color');
    expect(color).toHaveStyle({
      '--bothub-select-field-value-color': 'red',
      margin: '2px',
    });
    expect(errorText).toHaveClass('bh-select-field__error-text');
    expect(skeleton).toHaveClass('bh-skeleton', 'bh-select-field__skeleton');
  });

  test('SelectFieldLabel keeps working as a label node and with styled()', () => {
    const Important = styled(SelectFieldLabel)`
      color: red;
    `;
    const { getByText } = customRender(
      <>
        <SelectField label={<SelectFieldLabel>Node label</SelectFieldLabel>} />
        <Important forwardedAs="label">Important</Important>
      </>,
    );

    expect(getByText('Node label')).toHaveClass(
      'bh-typography__input-sm',
      'bh-select-field__label',
    );
    expect(getByText('Important')).toHaveClass('bh-select-field__label');
  });
});

describe('SelectField styles', () => {
  const file = path.join(__dirname, 'styles.module.scss');

  test('the states of the trigger win in the order of the former branches', async () => {
    const rules = await readRules(file);
    const order = [
      '.bh-select-field__input',
      '.bh-select-field__input-multiple',
      '.bh-select-field__input-blur',
      '.bh-select-field__input-open',
      '.bh-select-field__input-error',
      '.bh-select-field__input-disabled',
      '.bh-select-field__input-loading',
      '.bh-select-field__input-skeleton',
    ].map((selector) => indexOf(rules, selector));

    expect(order).not.toContain(-1);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    // The hover border existed only without an error, disabled and skeleton,
    // with the specificity of a class and :hover.
    expect(
      rules[
        indexOf(
          rules,
          '.bh-select-field__input:where(:not(.bh-select-field__input-error):not(.bh-select-field__input-disabled):not(.bh-select-field__input-skeleton)):hover',
        )
      ][1],
    ).toBe('border-color:var(--bothub-colors-accent-primary)');
  });

  test('the clear button shows while open and on hover, never while disabled', async () => {
    const rules = await readRules(file);
    const clearRules = rules.filter(([selector]) =>
      selector.includes('clear-button'),
    );

    expect(clearRules).toEqual([
      [
        '.bh-select-field__input .bh-select-field__clear-button',
        'visibility:hidden',
      ],
      [
        '.bh-select-field__input:where(.bh-select-field__input-open:not(.bh-select-field__input-disabled)) .bh-select-field__clear-button',
        'visibility:visible',
      ],
      [
        '.bh-select-field__input:where(:not(.bh-select-field__input-disabled)):hover .bh-select-field__clear-button',
        'visibility:visible',
      ],
    ]);
  });

  test('the native input keeps its autofill and disabled rules', async () => {
    const rules = await readRules(file);
    const autofill = rules.filter(([selector]) =>
      selector.includes('-webkit-autofill'),
    );

    expect(autofill).toHaveLength(2);
    autofill.forEach(([, declarations]) =>
      expect(declarations).toMatch(
        /box-shadow:0 0 0 calc\(.*100px\) var\(--bothub-colors-gray-scale-gray4\) inset/,
      ),
    );
    expect(
      rules[
        indexOf(rules, '.bh-select-field__input-native:where(:disabled)')
      ][1],
    ).toBe('cursor:not-allowed');
  });
});
