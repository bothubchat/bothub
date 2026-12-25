import { describe, test, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import {
  css,
  ServerStyleSheet,
  styled,
  ThemeProvider as StyledThemeProvider,
} from 'styled-components';
import React, { createRef } from 'react';
import { customRender, TestProvider } from '@/ui/tests';
import { standardDark } from '@/ui/theme';
import { UploadIcon } from '@/ui/icons';
import {
  FileField,
  FileFieldBlock,
  FileFieldErrorText,
  FileFieldFiles,
  FileFieldInput,
  FileFieldLabel,
  FileFieldPlaceholder,
  FileFieldStyled,
} from './index';

const a = new File(['a'], 'a.txt', { type: 'text/plain' });
const b = new File(['b'], 'b.pdf', { type: 'application/pdf' });

const getInput = (container: HTMLElement) =>
  container.querySelector('input[type="file"]') as HTMLInputElement;

describe('FileField', () => {
  afterEach(() => {
    cleanup();
  });

  test('keeps selected files when uncontrolled and reports them', () => {
    const onChange = vi.fn();
    const { container, getByText } = customRender(
      <FileField onChange={onChange} />,
    );

    fireEvent.change(getInput(container), { target: { files: [a] } });
    fireEvent.change(getInput(container), { target: { files: [b] } });

    expect(onChange).toHaveBeenLastCalledWith([a, b]);
    expect(getByText('a.txt')).not.toBeNull();
    expect(getByText('b.pdf')).not.toBeNull();
  });

  test('switches between uncontrolled and controlled without crashing', () => {
    const { rerender, queryByText } = customRender(<FileField />);

    rerender(
      <TestProvider>
        <FileField files={[a]} />
      </TestProvider>,
    );
    expect(queryByText('a.txt')).not.toBeNull();

    rerender(
      <TestProvider>
        <FileField />
      </TestProvider>,
    );
    expect(queryByText('a.txt')).toBeNull();
  });

  test('keeps the input focusable', () => {
    const { container } = customRender(<FileField />);
    const input = getInput(container);

    input.focus();
    expect(document.activeElement).toBe(input);
  });

  test('renders the classes of the SCSS module', () => {
    const { container, getByText } = customRender(
      <FileField
        label="Files"
        placeholder="Upload"
        error="Error"
      />,
    );
    const root = container.firstElementChild!;
    const block = container.querySelector('label')!;

    expect(root).toHaveClass('bh-file-field', 'bh-file-field__limited-width');
    // The accent border on hover: neither with an error nor disabled.
    expect(root).not.toHaveClass(
      'bh-file-field__hoverable',
      'bh-file-field__closed',
    );
    expect(getByText('Files')).toHaveClass(
      'bh-typography__input-sm',
      'bh-file-field__label',
    );
    expect(block).toHaveClass(
      'bh-file-field__block',
      'bh-file-field__block-error',
    );
    expect(getInput(container)).toHaveClass('bh-file-field__input');
    expect(getByText('Upload')).toHaveClass(
      'bh-typography__input-sm',
      'bh-file-field__placeholder',
    );
    expect(getByText('Error')).toHaveClass(
      'bh-typography__input-md',
      'bh-file-field__error-text',
    );
  });

  test('fullWidth, disabled and open are classes', () => {
    const { container, queryByText } = customRender(
      <FileField
        label="Files"
        placeholder="Upload"
        fullWidth
        disabled
        open={false}
      />,
    );
    const root = container.firstElementChild!;

    expect(root).toHaveClass('bh-file-field__closed');
    expect(root).not.toHaveClass(
      'bh-file-field__hoverable',
      'bh-file-field__limited-width',
    );
    expect(container.querySelector('label')).toHaveClass(
      'bh-file-field__block-disabled',
      'bh-file-field__block-closed',
    );
    // A closed field shows the icon only
    expect(queryByText('Files')).toBeNull();
    expect(queryByText('Upload')).toBeNull();
    expect(getInput(container)).toBeDisabled();
    cleanup();

    const enabled = customRender(<FileField placeholder="Upload" />).container;
    expect(enabled.firstElementChild).toHaveClass('bh-file-field__hoverable');
  });

  test('the input is always multiple, as before', () => {
    const { container } = customRender(
      <FileField
        multiple={false}
        accept=".txt"
        id="upload"
      />,
    );
    const input = getInput(container);

    expect(input).toHaveAttribute('multiple');
    expect(input).toHaveAttribute('accept', '.txt');
    expect(input).toHaveAttribute('id', 'upload');

    fireEvent.change(input, { target: { files: [a, b] } });
    expect(container.querySelectorAll('.bh-badge')).toHaveLength(1);
  });

  test('files are brick badges with the badge text and a delete button', () => {
    const onChange = vi.fn();
    const { container, getByText } = customRender(
      <FileField
        files={[a, b]}
        onChange={onChange}
      />,
    );
    const files = container.querySelector('.bh-file-field__files')!;
    const badges = files.querySelectorAll('.bh-badge');

    expect(badges).toHaveLength(2);
    expect(badges[0]).toHaveClass('bh-badge__brick');
    expect(getByText('a.txt')).toHaveClass(
      'bh-typography__body-s-medium',
      'bh-badge__text',
    );

    fireEvent.click(badges[1].querySelector('button')!);
    expect(onChange).toHaveBeenCalledWith([a]);
  });

  test('the default icon takes the white of the theme, `icon` replaces it', () => {
    const { container, rerender } = customRender(<FileField />);
    const icon = container.querySelector('label > svg') as SVGElement;

    expect(icon).toHaveAttribute('width', '16');
    // FileFieldIcon's fill: the white of the theme
    expect(icon.style.color).toBe('rgb(255, 255, 255)');
    expect(standardDark.colors.base.white.toLowerCase()).toBe('#ffffff');

    rerender(
      <TestProvider>
        <FileField icon={<UploadIcon data-test="upload" />} />
      </TestProvider>,
    );
    expect(container.querySelector('[data-test="upload"]')).not.toBeNull();
  });

  test('passes className, style, ref and DOM props to the root', () => {
    const ref = createRef<HTMLDivElement>();
    const onMouseEnter = vi.fn();
    const { container } = customRender(
      <FileField
        ref={ref}
        className="custom"
        style={{ width: 200 }}
        data-test="field"
        onMouseEnter={onMouseEnter}
      />,
    );
    const root = container.firstElementChild as HTMLDivElement;

    fireEvent.mouseEnter(root);

    expect(root).toHaveClass('bh-file-field', 'custom');
    expect(root.style.width).toBe('200px');
    expect(root).toHaveAttribute('data-test', 'field');
    expect(ref.current).toBe(root);
    expect(onMouseEnter).toHaveBeenCalledTimes(1);
  });

  test('a styled() wrapper adds its class, `forwardedAs` picks the root element', () => {
    const Wrapped = styled(FileField)`
      max-width: 100%;
    `;
    const { container } = customRender(
      <>
        <Wrapped />
        <Wrapped forwardedAs="section" />
      </>,
    );
    const [div, section] = Array.from(container.children);

    expect(div).toHaveClass('bh-file-field');
    expect(div.classList.length).toBeGreaterThan(2);
    expect(section.tagName).toBe('SECTION');
    expect(section).toHaveClass('bh-file-field');
    expect(section).not.toHaveAttribute('as');
    expect(section).not.toHaveAttribute('forwardedAs');
  });

  test('the FileFieldBlock selector selects the block of every FileField', () => {
    expect(
      css`
        ${FileFieldBlock} {
          border-style: dashed;
        }
        ${FileFieldLabel} {
          color: red;
        }
      `.join(''),
    ).toMatch(/\.bh-file-field__block[^]*\.bh-file-field__label/);
  });

  test('legacy parts render the FileField classes', () => {
    const { container } = customRender(
      <FileFieldStyled
        $error
        $fullWidth
        $disabled={false}
        $open={false}
      >
        <FileFieldLabel>label</FileFieldLabel>
        <FileFieldBlock
          $error={false}
          $disabled
          $open
        >
          <FileFieldInput />
          <FileFieldPlaceholder>placeholder</FileFieldPlaceholder>
          <FileFieldFiles />
        </FileFieldBlock>
        <FileFieldErrorText>error</FileFieldErrorText>
      </FileFieldStyled>,
    );
    const root = container.firstElementChild!;
    const [label, block, error] = Array.from(root.children);

    expect(root).toHaveClass('bh-file-field', 'bh-file-field__closed');
    expect(root).not.toHaveClass(
      'bh-file-field__hoverable',
      'bh-file-field__limited-width',
    );
    expect(label).toHaveClass('bh-file-field__label');
    expect(block).toHaveClass(
      'bh-file-field__block',
      'bh-file-field__block-disabled',
    );
    const [input, placeholder, files] = Array.from(block.children);
    expect(input).toHaveAttribute('type', 'file');
    expect(input).toHaveAttribute('multiple');
    expect(input).toHaveClass('bh-file-field__input');
    expect(placeholder).toHaveClass('bh-file-field__placeholder');
    expect(files).toHaveClass('bh-file-field__files');
    expect(error).toHaveClass('bh-file-field__error-text');
  });

  test('renders no styled-components CSS without files', () => {
    const sheet = new ServerStyleSheet();
    try {
      renderToString(
        sheet.collectStyles(
          <StyledThemeProvider theme={standardDark}>
            <FileField
              label="Files"
              placeholder="Upload"
              error="Error"
            />
            <FileField
              disabled
              open={false}
            />
          </StyledThemeProvider>,
        ),
      );

      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
