import { describe, test, expect, afterEach } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { createRef } from 'react';
import { customRender } from '@/ui/tests';
import {
  TextAreaField,
  TextAreaFieldBlock,
  TextAreaFieldTextArea,
} from './index';

describe('TextAreaField', () => {
  afterEach(() => {
    cleanup();
  });

  test('links the label and the error to the textarea', () => {
    customRender(
      <TextAreaField
        label="Prompt"
        error="Too long"
      />,
    );

    const textarea = screen.getByLabelText('Prompt');
    expect(textarea.tagName).toBe('TEXTAREA');
    expect(textarea.getAttribute('aria-invalid')).toBe('true');

    const describedBy = textarea.getAttribute('aria-describedby')!;
    expect(document.getElementById(describedBy)?.textContent).toBe('Too long');
  });

  test('keeps aria attributes passed by the parent', () => {
    customRender(
      <>
        <span id="custom-label">Custom</span>
        <TextAreaField
          label="Prompt"
          aria-labelledby="custom-label"
        />
      </>,
    );

    expect(screen.getByLabelText('Custom').tagName).toBe('TEXTAREA');
  });

  test('renders the classes of the SCSS module', () => {
    const { container, getByText } = customRender(
      <TextAreaField
        label="Label"
        error="Error"
      />,
    );
    const root = container.firstElementChild!;
    const textarea = container.querySelector('textarea')!;

    expect(root).toHaveClass(
      'bh-text-area-field',
      'bh-text-area-field__limited-width',
    );
    expect(getByText('Label')).toHaveClass(
      'bh-typography__input-sm',
      'bh-text-area-field__label',
    );
    expect(textarea.parentElement).toHaveClass(
      'bh-text-area-field__block',
      'bh-text-area-field__block-error',
    );
    expect(textarea).toHaveClass('bh-text-area-field__textarea');
    expect(getByText('Error')).toHaveClass(
      'bh-typography__input-sm',
      'bh-text-area-field__error-text',
    );
  });

  test('fullWidth, disabled, glow and skeleton are classes', () => {
    const { container } = customRender(
      <>
        <TextAreaField
          fullWidth
          disabled
          glow
        />
        <TextAreaField skeleton />
      </>,
    );
    const [field, skeleton] = Array.from(container.children);

    expect(field).toHaveClass('bh-text-area-field__disabled');
    expect(field).not.toHaveClass('bh-text-area-field__limited-width');
    expect(field.lastElementChild).toHaveClass(
      'bh-text-area-field__block-disabled',
      'bh-text-area-field__block-glow',
    );
    expect(skeleton.lastElementChild).toHaveClass(
      'bh-text-area-field__block-skeleton',
    );
    expect(skeleton.querySelector('.bh-skeleton')).toHaveClass(
      'bh-text-area-field__skeleton',
    );
    expect(
      (skeleton.querySelector('.bh-skeleton') as HTMLElement).style.cssText,
    ).toBe('--bothub-skeleton-width: 160px; --bothub-skeleton-height: 18px;');
    expect(skeleton.querySelector('textarea')).toBeNull();
  });

  test('the focus of the textarea is a class of the block', () => {
    const { container } = customRender(<TextAreaField />);
    const textarea = container.querySelector('textarea')!;

    fireEvent.focus(textarea);
    expect(textarea.parentElement).toHaveClass(
      'bh-text-area-field__block-focus',
    );

    fireEvent.blur(textarea);
    expect(textarea.parentElement).not.toHaveClass(
      'bh-text-area-field__block-focus',
    );
  });

  test('className goes to the root, textarea props and ref to the textarea', () => {
    const ref = createRef<HTMLTextAreaElement>();
    const { container } = customRender(
      <TextAreaField
        ref={ref}
        className="custom"
        style={{ height: 40 }}
        placeholder="Placeholder"
        rows={3}
      />,
    );
    const textarea = container.querySelector('textarea')!;

    expect(container.firstElementChild).toHaveClass(
      'bh-text-area-field',
      'custom',
    );
    expect(textarea.style.height).toBe('40px');
    expect(textarea).toHaveAttribute('placeholder', 'Placeholder');
    expect(textarea).toHaveAttribute('rows', '3');
    expect(ref.current).toBe(textarea);
  });

  test('renderTextAreaBlock with the block and textarea parts', () => {
    const textareaRef = createRef<HTMLTextAreaElement>();
    const { container } = customRender(
      <TextAreaField
        error
        renderTextAreaBlock={(blockProps) => (
          <TextAreaFieldBlock
            className="custom"
            $disabled={blockProps.disabled}
            $error={blockProps.error}
            $focus={blockProps.focus}
            $skeleton={blockProps.skeleton}
          >
            <TextAreaFieldTextArea
              {...blockProps.textarea}
              ref={textareaRef}
            />
          </TextAreaFieldBlock>
        )}
      />,
    );
    const textarea = container.querySelector('textarea')!;

    expect(textarea).toBe(textareaRef.current);
    expect(textarea).toHaveClass('bh-text-area-field__textarea');
    expect(textarea.parentElement).toHaveClass(
      'bh-text-area-field__block',
      'bh-text-area-field__block-error',
      'custom',
    );

    fireEvent.focus(textarea);
    expect(textarea.parentElement).toHaveClass(
      'bh-text-area-field__block-focus',
    );
  });

  test('the props of TextAreaFieldBlock are classes', () => {
    const { container } = customRender(
      <>
        <TextAreaFieldBlock
          $focus
          $error={false}
          $disabled={false}
          $skeleton={false}
          $glow
        />
        <TextAreaFieldBlock
          $focus={false}
          $error={false}
          $disabled
          $skeleton={false}
        />
      </>,
    );
    const [focused, disabled] = Array.from(container.children);

    expect(focused.className).toBe(
      'bh-text-area-field__block bh-text-area-field__block-focus bh-text-area-field__block-glow bh-text-area-field__block-hoverable',
    );
    expect(disabled.className).toBe(
      'bh-text-area-field__block bh-text-area-field__block-disabled',
    );
    expect(focused.getAttributeNames()).toEqual(['class']);
  });
});
