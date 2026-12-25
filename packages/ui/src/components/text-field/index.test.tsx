import { describe, test, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import {
  css,
  ServerStyleSheet,
  styled,
  ThemeProvider as StyledThemeProvider,
} from 'styled-components';
import React, { createRef, useState } from 'react';
import { customRender, TestProvider } from '@/ui/tests';
import { standardDark } from '@/ui/theme';
import { EmailCircleIcon } from '@/ui/icons';
import {
  TextField,
  TextFieldBlock,
  TextFieldClearButton,
  TextFieldColorPreview,
  TextFieldErrorText,
  TextFieldInput,
  TextFieldLabel,
  TextFieldSkeleton,
  TextFieldStyled,
} from './index';

// Server-side rendering without the root ThemeProvider, whose global style
// is styled-components CSS of its own.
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

const getBlock = (container: HTMLElement) =>
  container.querySelector('label') as HTMLLabelElement;

describe('TextField', () => {
  afterEach(() => {
    cleanup();
  });

  test('renders the classes of the SCSS module', () => {
    const { container, getByText } = customRender(
      <TextField
        label="Label"
        error="Error"
        placeholder="Placeholder"
      />,
    );
    const root = container.firstElementChild!;
    const input = container.querySelector('input')!;

    expect(root).toHaveClass('bh-text-field');
    expect(root).not.toHaveClass(
      'bh-text-field__full-width',
      'bh-text-field__disabled',
    );
    expect(getByText('Label')).toHaveClass(
      'bh-typography__input-sm',
      'bh-text-field__label',
    );
    expect(getBlock(container)).toHaveClass(
      'bh-text-field__block',
      'bh-text-field__block-primary',
      'bh-text-field__block-error',
    );
    expect(input).toHaveClass(
      'bh-text-field__input',
      'bh-text-field__input-primary',
    );
    expect(getByText('Error')).toHaveClass(
      'bh-typography__input-sm',
      'bh-text-field__error-text',
    );
  });

  test('variant, fullWidth, disabled and skeleton are classes', () => {
    const { container, rerender } = customRender(
      <TextField
        variant="secondary"
        fullWidth
        disabled
        value="value"
      />,
    );

    expect(container.firstElementChild).toHaveClass(
      'bh-text-field',
      'bh-text-field__full-width',
      'bh-text-field__disabled',
    );
    expect(getBlock(container)).toHaveClass(
      'bh-text-field__block-secondary',
      'bh-text-field__block-disabled',
    );
    expect(getBlock(container)).not.toHaveClass(
      'bh-text-field__block-primary',
      'bh-text-field__block-error',
    );
    expect(container.querySelector('input')).toHaveClass(
      'bh-text-field__input-secondary',
    );

    rerender(
      <TestProvider>
        <TextField
          skeleton
          error="Error"
        />
      </TestProvider>,
    );

    const block = getBlock(container);
    expect(block).toHaveClass(
      'bh-text-field__block-primary',
      'bh-text-field__block-skeleton',
    );
    // The skeleton block never shows the error border
    expect(block).not.toHaveClass('bh-text-field__block-error');
    expect(block.firstElementChild).toHaveClass(
      'bh-skeleton',
      'bh-text-field__skeleton',
    );
    expect(container.querySelector('input')).toBeNull();
  });

  test('a variant other than primary is styled like secondary', () => {
    const { container } = customRender(
      <TextField
        variant={'other' as 'secondary'}
        value="value"
      />,
    );

    expect(getBlock(container)).toHaveClass('bh-text-field__block-secondary');
    expect(container.querySelector('input')).toHaveClass(
      'bh-text-field__input-secondary',
    );
  });

  test('passes className, style, ref and DOM props to the root', () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = customRender(
      <TextField
        ref={ref}
        className="custom"
        style={{ width: 200 }}
        id="field"
        data-test="field"
        inputStyles={{ height: 60 }}
      />,
    );
    const root = container.firstElementChild as HTMLDivElement;

    expect(root).toHaveClass('bh-text-field', 'custom');
    expect(root.className.endsWith('custom')).toBe(true);
    expect(root.style.width).toBe('200px');
    expect(root).toHaveAttribute('id', 'field');
    expect(root).toHaveAttribute('data-test', 'field');
    expect(ref.current).toBe(root);
    expect(getBlock(container).style.height).toBe('60px');
  });

  test('a styled() wrapper adds its class, `forwardedAs` picks the root element', () => {
    const Wrapped = styled(TextField).attrs({
      fullWidth: true,
      variant: 'secondary',
    })`
      padding-right: 8px;
    `;
    const { container } = customRender(
      <>
        <Wrapped value="value" />
        <Wrapped
          forwardedAs="section"
          value="value"
        />
      </>,
    );
    const [div, section] = Array.from(container.children);

    expect(div.tagName).toBe('DIV');
    expect(div).toHaveClass('bh-text-field', 'bh-text-field__full-width');
    expect(div.classList.length).toBeGreaterThan(2);
    expect(div.querySelector('label')).toHaveClass(
      'bh-text-field__block-secondary',
    );
    expect(section.tagName).toBe('SECTION');
    expect(section).toHaveClass('bh-text-field');
    expect(section).not.toHaveAttribute('as');
    expect(section).not.toHaveAttribute('forwardedAs');
  });

  test('`theme` and `forwardedAs` given to TextField itself do not reach the DOM', () => {
    const props = { theme: standardDark, forwardedAs: 'section' };
    const { container } = customRender(
      <TextField {...(props as React.ComponentProps<typeof TextField>)} />,
    );
    const root = container.firstElementChild!;

    expect(root.tagName).toBe('DIV');
    expect(root).not.toHaveAttribute('theme');
    expect(root).not.toHaveAttribute('forwardedas');
  });

  test('the clear button is a Button with the clear button class', () => {
    const { container, rerender } = customRender(
      <TextField
        clearable
        value="value"
        clearAriaLabel="Clear"
      />,
    );
    const button = screen.getByLabelText('Clear');

    expect(button.tagName).toBe('BUTTON');
    expect(button).toHaveClass('bh-text-field__clear-button');
    expect(getBlock(container).lastElementChild).toBe(button);
    expect(button.querySelector('svg')).toHaveAttribute('width', '12');

    rerender(
      <TestProvider>
        <TextField
          clearable
          bigClearButton
          value="value"
          clearAriaLabel="Clear"
        />
      </TestProvider>,
    );
    expect(screen.getByLabelText('Clear').querySelector('svg')).toHaveAttribute(
      'width',
      '16',
    );

    rerender(
      <TestProvider>
        <TextField
          clearable
          value=""
          clearAriaLabel="Clear"
        />
      </TestProvider>,
    );
    expect(screen.queryByLabelText('Clear')).toBeNull();
  });

  test('clear button reports the empty value through onChange', () => {
    const onChange = vi.fn();
    const onValueChange = vi.fn();
    const onClearButtonClick = vi.fn();

    const Controlled = () => {
      const [value, setValue] = useState('hello');

      return (
        <TextField
          aria-label="Search"
          clearable
          clearAriaLabel="Clear"
          value={value}
          onChange={(event) => {
            onChange(event.target.value);
            setValue(event.target.value);
          }}
          onValueChange={onValueChange}
          onClearButtonClick={onClearButtonClick}
        />
      );
    };
    customRender(<Controlled />);

    fireEvent.click(screen.getByLabelText('Clear'));

    expect(onChange).toHaveBeenCalledWith('');
    expect(onValueChange).toHaveBeenCalledWith('');
    expect(onClearButtonClick).toHaveBeenCalledTimes(1);
    expect((screen.getByLabelText('Search') as HTMLInputElement).value).toBe(
      '',
    );
  });

  test('the password button toggles the input type', () => {
    customRender(
      <TextField
        aria-label="Password"
        type="password"
        value="secret"
        onChange={() => {}}
        showPasswordAriaLabel="Show"
        hidePasswordAriaLabel="Hide"
      />,
    );
    const input = screen.getByLabelText('Password');
    const button = screen.getByLabelText('Show');

    expect(button).toHaveClass('bh-text-field__showpass-button');
    expect(input).toHaveAttribute('type', 'password');

    fireEvent.click(button);

    expect(input).toHaveAttribute('type', 'text');
    expect(screen.getByLabelText('Hide')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('icons of a search field are direct children of the block', () => {
    const { container } = customRender(
      <TextField
        type="search"
        startIcon={<EmailCircleIcon />}
        endIcon={<EmailCircleIcon />}
      />,
    );
    const icons = getBlock(container).querySelectorAll(':scope > svg');

    // The start icon and the search icon; a search field has no end icon
    expect(icons).toHaveLength(2);
    icons.forEach((icon) => expect(icon).toHaveAttribute('width', '16'));
  });

  test('the color preview gets its color inline, with no class per color', () => {
    // jsdom has no CSS.supports, which the color preview needs
    vi.stubGlobal('CSS', { supports: () => true });
    const first = renderStyles(
      <TextField
        type="color"
        value="#111111"
      />,
    );
    const second = renderStyles(
      <TextField
        type="color"
        value="#222222"
      />,
    );
    const { container } = customRender(
      <TextField
        type="color"
        value="#333333"
      />,
    );

    vi.unstubAllGlobals();

    expect(first.html).toContain('background:#111111');
    expect(first.css).toBe('');
    expect(second.css).toBe('');
    const swatch = container.querySelector('.bh-text-field__color')!;
    expect(swatch.tagName).toBe('LABEL');
    expect(swatch.querySelector('input')).toHaveAttribute('type', 'color');
    expect(swatch.querySelector('input')).toHaveClass(
      'bh-text-field__color-input',
    );
    expect(
      (swatch.querySelector('.bh-text-field__color-preview') as HTMLElement)
        .style.background,
    ).toBe('rgb(51, 51, 51)');
    // The text input shows the value
    expect(container.querySelectorAll('input')[1]).toHaveAttribute(
      'type',
      'text',
    );
  });

  test('renders no styled-components CSS without a clear button', () => {
    const { css: styles } = renderStyles(
      <>
        <TextField
          label="Label"
          error="Error"
          startIcon={<EmailCircleIcon />}
        />
        <TextField
          variant="secondary"
          type="password"
          value="secret"
          skeleton
        />
        <TextField
          type="password"
          value="secret"
          disabled
          fullWidth
        />
      </>,
    );

    expect(styles).toBe('');
  });
});

describe('TextField parts', () => {
  afterEach(() => {
    cleanup();
  });

  test('their component ids are the classes TextField renders', () => {
    const selectors = css`
      ${TextFieldStyled} {
        color: red;
      }
      ${TextFieldBlock} {
        color: red;
      }
      ${TextFieldClearButton} {
        color: red;
      }
      ${TextFieldLabel} {
        color: red;
      }
      ${TextFieldErrorText} {
        color: red;
      }
      ${TextFieldInput} {
        color: red;
      }
    `.join('');

    [
      'bh-text-field',
      'bh-text-field__block',
      'bh-text-field__clear-button',
      'bh-text-field__label',
      'bh-text-field__error-text',
      'bh-text-field__input',
    ].forEach((className) => expect(selectors).toContain(`.${className}`));
  });

  test('a TextFieldBlock selector styles the block of a TextField', () => {
    const Parent = styled.div`
      ${TextFieldBlock} {
        border-color: red;
      }
    `;
    const { css: styles } = renderStyles(
      <Parent>
        <TextField />
      </Parent>,
    );

    expect(styles).toMatch(/\.bh-text-field__block\s*\{border-color:red;\}/);
  });

  test('TextFieldBlock maps its props to the block classes', () => {
    const { container } = customRender(
      <>
        <TextFieldBlock
          $variant="secondary"
          $error={false}
          $disabled={false}
          $skeleton={false}
          $focus
          $hover
        />
        <TextFieldBlock
          $variant="primary"
          $error
          $disabled
          $skeleton
        />
      </>,
    );
    const [first, second] = Array.from(container.children);

    expect(first.tagName).toBe('LABEL');
    expect(first).toHaveClass(
      'bh-text-field__block',
      'bh-text-field__block-secondary',
      'bh-text-field__block-highlighted',
      'bh-text-field__block-secondary-focus',
      'bh-text-field__block-icons',
      'bh-text-field__block-icons-focus',
      'bh-text-field__block-clearable',
      'bh-text-field__block-clear-shown',
    );
    expect(second).toHaveClass(
      'bh-text-field__block-primary',
      'bh-text-field__block-error',
      'bh-text-field__block-disabled',
      'bh-text-field__block-skeleton',
    );
    // No icon fills and no clear button while disabled or a skeleton.
    [
      'bh-text-field__block-highlighted',
      'bh-text-field__block-icons',
      'bh-text-field__block-clearable',
    ].forEach((name) => expect(second).not.toHaveClass(name));
  });

  test('the label and error text parts are Typography with their classes', () => {
    const ImportantLabel = styled(TextFieldLabel)`
      color: #d32f2f;
    `;
    const { getByText } = customRender(
      <>
        <TextFieldLabel>label</TextFieldLabel>
        <ImportantLabel>important</ImportantLabel>
        <TextFieldErrorText>error</TextFieldErrorText>
      </>,
    );

    expect(getByText('label')).toHaveClass(
      'bh-typography__input-sm',
      'bh-text-field__label',
    );
    expect(getByText('important')).toHaveClass('bh-text-field__label');
    expect(getByText('important').classList.length).toBeGreaterThan(5);
    expect(getByText('error')).toHaveClass(
      'bh-typography__input-sm',
      'bh-text-field__error-text',
    );
  });

  test('legacy parts render the TextField classes', () => {
    const { container } = customRender(
      <>
        <TextFieldStyled
          $fullWidth
          $disabled={false}
        />
        <TextFieldInput
          $variant="secondary"
          type="color"
        />
        <TextFieldColorPreview $color="#0f9d58" />
        <TextFieldColorPreview
          $color="#0f9d58"
          style={{ background: '#d32f2f' }}
        />
        <TextFieldClearButton $big />
        <TextFieldSkeleton />
      </>,
    );
    const [root, input, preview, styledPreview, button, skeleton] = Array.from(
      container.children,
    ) as HTMLElement[];

    expect(root).toHaveClass('bh-text-field', 'bh-text-field__full-width');
    expect(input).toHaveClass(
      'bh-text-field__input',
      'bh-text-field__input-secondary',
    );
    expect(preview).toHaveClass('bh-text-field__color-preview');
    expect(preview.style.background).toBe('rgb(15, 157, 88)');
    // `style` always won over `$color`
    expect(styledPreview.style.background).toBe('rgb(211, 47, 47)');
    expect(button.tagName).toBe('BUTTON');
    expect(button).toHaveClass('bh-text-field__clear-button');
    expect(button.querySelector('svg')).toHaveAttribute('width', '16');
    expect(skeleton).toHaveClass('bh-skeleton', 'bh-text-field__skeleton');
  });
});
