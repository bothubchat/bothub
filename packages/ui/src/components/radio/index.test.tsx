import React from 'react';
import { describe, test, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet, styled } from 'styled-components';
import { customRender } from '@/ui/tests';
import { Radio } from './index';
import classes from './styles.module.scss';

describe('Radio', () => {
  afterEach(() => {
    cleanup();
  });

  test('the classes are those of the SCSS module', () => {
    expect(classes).toEqual({
      root: 'bh-radio',
      disabled: 'bh-radio__disabled',
      circle: 'bh-radio__circle',
      'circle-border': 'bh-radio__circle-border',
      dot: 'bh-radio__dot',
      label: 'bh-radio__label',
      input: 'bh-radio__input',
    });
  });

  test('renders a label with the input, the circle and the text', () => {
    const { container } = customRender(<Radio label="Label" />);
    const root = container.firstElementChild!;
    const [input, circle, text] = Array.from(root.children);

    expect(root.tagName).toBe('LABEL');
    expect(root.getAttribute('class')).toBe('bh-radio');
    expect(input.tagName).toBe('INPUT');
    expect(input).toHaveAttribute('type', 'radio');
    expect(input.getAttribute('class')).toBe('bh-radio__input');
    expect(circle.getAttribute('class')).toBe(
      'bh-radio__circle bh-radio__circle-border',
    );
    expect(circle.firstElementChild!.getAttribute('class')).toBe(
      'bh-radio__dot',
    );
    expect(text).toHaveClass(
      'bh-typography',
      'bh-typography__body-m-medium',
      'bh-radio__label',
    );
    expect(text.textContent).toBe('Label');
  });

  test('disabled is a class of the label', () => {
    const { container } = customRender(<Radio disabled />);

    expect(container.firstElementChild!.getAttribute('class')).toBe(
      'bh-radio bh-radio__disabled',
    );
    expect(container.querySelector('input')).toBeDisabled();
  });

  test('an icon replaces the circle', () => {
    const { container } = customRender(
      <Radio icon={<i data-testid="icon" />} />,
    );

    expect(screen.getByTestId('icon').parentElement).toBe(
      container.firstElementChild,
    );
    expect(container.querySelector('.bh-radio__circle')).toBeNull();
  });

  test('a skeleton is a Skeleton circle without the border', () => {
    const { container } = customRender(
      <Radio
        skeleton
        label
      />,
    );
    const root = container.firstElementChild!;
    const [circle, label] = Array.from(root.children);

    expect(root.querySelector('input')).toBeNull();
    expect(circle.getAttribute('class')).toBe(
      'bh-skeleton bh-skeleton__rounded bh-radio__circle',
    );
    expect(label).toHaveClass('bh-radio__label');
    expect(label.firstElementChild).toHaveClass('bh-skeleton');
  });

  test('className goes to the label, the rest to the input', () => {
    const ref = React.createRef<HTMLInputElement>();
    const { container } = customRender(
      <Radio
        ref={ref}
        className="custom"
        style={{ opacity: 0.5 }}
        name="group"
        value="a"
      />,
    );
    const root = container.firstElementChild!;
    const input = root.querySelector('input')!;

    expect(root.getAttribute('class')).toBe('bh-radio custom');
    expect(ref.current).toBe(input);
    expect(input.style.opacity).toBe('0.5');
    expect(input).toHaveAttribute('name', 'group');
    expect(input).toHaveAttribute('value', 'a');
  });

  test('calls onChange and onValueChange', () => {
    const onChange = vi.fn();
    const onValueChange = vi.fn();
    customRender(
      <Radio
        label="Label"
        onChange={onChange}
        onValueChange={onValueChange}
      />,
    );

    fireEvent.click(screen.getByText('Label'));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onValueChange).toHaveBeenLastCalledWith(true);
    expect(screen.getByRole('radio')).toBeChecked();
  });

  test('a styled() wrapper adds its class to the label, `forwardedAs` picks the input element', () => {
    const Wrapped = styled(Radio).attrs({ name: 'group' })<{
      $active: boolean;
    }>`
      z-index: 1;
    `;
    const { container } = customRender(
      <Wrapped
        $active
        forwardedAs="button"
      />,
    );
    const root = container.firstElementChild!;

    expect(root).toHaveClass('bh-radio');
    expect(root.classList.length).toBeGreaterThan(1);
    expect(root.firstElementChild!.tagName).toBe('BUTTON');
    expect(root.firstElementChild).toHaveAttribute('name', 'group');
    expect(container.querySelector('[as]')).toBeNull();
    expect(container.querySelector('[theme]')).toBeNull();
  });

  test('renders no styled-components CSS of its own', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(
          <>
            <Radio label="Label" />
            <Radio
              skeleton
              label
            />
          </>,
        ),
      );

      expect(html).toContain('bh-radio__circle');
      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
