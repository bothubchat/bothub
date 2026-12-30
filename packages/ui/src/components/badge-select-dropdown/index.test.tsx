import React from 'react';
import { describe, test, expect, afterEach, beforeAll, vi } from 'vitest';
import { cleanup, fireEvent } from '@testing-library/react';
import { customRender } from '@/ui/tests';
import { Gpt35Icon } from '@/ui/icons';
import { BadgeSelectDropdown } from './index';
import classes from './styles.module.scss';

const options = [
  { icon: <Gpt35Icon />, value: 'model-1', label: 'Model 1' },
  { icon: <Gpt35Icon />, value: 'model-2', label: 'Model 2' },
];

describe('BadgeSelectDropdown', () => {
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
    expect(classes).toEqual({
      root: 'bh-badge-select-dropdown',
      active: 'bh-badge-select-dropdown__active',
      'active-custom': 'bh-badge-select-dropdown__active-custom',
      text: 'bh-badge-select-dropdown__text',
      arrow: 'bh-badge-select-dropdown__arrow',
      'arrow-open': 'bh-badge-select-dropdown__arrow-open',
    });
  });

  test('renders the trigger with the module classes; opening sets the active ones', () => {
    const { container, getByText } = customRender(
      <BadgeSelectDropdown
        options={options}
        value={options[1]}
        className="custom"
      />,
    );
    const trigger = container.querySelector('button')!;

    expect(trigger.getAttribute('class')).toBe(
      'bh-badge-select-dropdown custom',
    );
    expect(trigger).toHaveAttribute('type', 'button');
    expect(trigger.getAttribute('style')).toBeNull();
    expect(getByText('Model 2', { selector: 'button *' })).toHaveClass(
      'bh-typography__body-s-medium',
      'bh-badge-select-dropdown__text',
    );
    const arrow = trigger.querySelector('svg')!;
    expect(arrow).toHaveClass(
      'bh-icon__size-16',
      'bh-badge-select-dropdown__arrow',
    );

    fireEvent.click(trigger);

    expect(trigger.getAttribute('class')).toBe(
      'bh-badge-select-dropdown bh-badge-select-dropdown__active custom',
    );
    expect(arrow).toHaveClass('bh-badge-select-dropdown__arrow-open');
    // The selected option takes the gray2 of the theme
    const selected = document.querySelector(
      '[data-test="Model 2"]',
    ) as HTMLElement;
    expect(selected).toHaveClass(
      'bh-select-field-select-modal-option-select-field-option__selected-custom',
    );
    expect(
      selected.style.getPropertyValue(
        '--bothub-select-field-option-selected-color',
      ),
    ).not.toBe('');
  });

  test('uses colorButtonOpened while open, as a custom property', () => {
    const { container } = customRender(
      <BadgeSelectDropdown
        options={options}
        colorButtonOpened="rgb(255, 0, 0)"
      />,
    );
    const trigger = container.querySelector('button')!;

    expect(trigger).toHaveStyle({
      '--bothub-badge-select-dropdown-color-opened': 'rgb(255, 0, 0)',
    });
    expect(trigger).not.toHaveClass('bh-badge-select-dropdown__active-custom');

    fireEvent.click(trigger);

    expect(trigger).toHaveClass(
      'bh-badge-select-dropdown__active',
      'bh-badge-select-dropdown__active-custom',
    );
  });
});
