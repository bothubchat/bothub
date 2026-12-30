import path from 'path';
import postcss from 'postcss';
import { describe, test, expect, afterEach, beforeAll, vi } from 'vitest';
import { cleanup, fireEvent } from '@testing-library/react';
import { customRender } from '@/ui/tests';
import { SelectField, SelectFieldLabel } from './index';
import classes from './styles.module.scss';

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
      'bh-select-field__input bh-select-field__input-error bh-select-field__input-clearable',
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
    ).toBe(
      [
        'bh-select-field__input',
        'bh-select-field__input-multiple',
        'bh-select-field__input-hoverable',
        'bh-select-field__input-clearable',
      ].join(' '),
    );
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
        'bh-select-field__input-clearable',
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

    expect(input.getAttribute('class')).toBe(
      'bh-select-field__input-native bh-select-field__input-native-disabled',
    );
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

  test('the color of a value is a custom property', () => {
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

  test('className goes to the root', () => {
    const { container } = customRender(
      <SelectField
        className="custom"
        data={data}
      />,
    );

    expect(container.firstElementChild!.getAttribute('class')).toBe(
      'bh-select-field bh-select-field__limited-width custom',
    );
  });
});

describe('SelectFieldLabel', () => {
  afterEach(() => {
    cleanup();
  });

  test('is the label for a `label` node', () => {
    const { getByText } = customRender(
      <SelectField
        label={
          <SelectFieldLabel
            component="p"
            className="custom"
          >
            Node label
          </SelectFieldLabel>
        }
      />,
    );

    expect(getByText('Node label').tagName).toBe('P');
    expect(getByText('Node label')).toHaveClass(
      'bh-typography__input-sm',
      'bh-select-field__label',
      'custom',
    );
  });
});

describe('SelectField styles', () => {
  const file = path.join(__dirname, 'styles.module.scss');

  test('the states of the trigger win in their order', async () => {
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
    // The hover border is there only without an error, disabled and skeleton,
    // with the specificity of a class and :hover.
    expect(
      rules[indexOf(rules, '.bh-select-field__input-hoverable:hover')][1],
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
        '.bh-select-field__input-clear-shown .bh-select-field__clear-button',
        'visibility:visible',
      ],
      [
        '.bh-select-field__input-clearable:hover .bh-select-field__clear-button',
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
      rules[indexOf(rules, '.bh-select-field__input-native-disabled')][1],
    ).toBe('cursor:not-allowed');
  });
});
