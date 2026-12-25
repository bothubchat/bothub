import { describe, test, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet, styled } from 'styled-components';
import { createRef } from 'react';
import { customRender, TestProvider } from '@/ui/tests';
import { DropzoneField } from './index';

const file = new File(['a'], 'a.txt', { type: 'text/plain' });

const getInput = (container: HTMLElement) =>
  container.querySelector('input[type="file"]') as HTMLInputElement;

describe('DropzoneField', () => {
  afterEach(() => {
    cleanup();
  });

  test('renders the error instead of leaking it to the DOM', () => {
    const { container, getByText } = customRender(
      <DropzoneField error="Too big" />,
    );

    expect(getByText('Too big')).not.toBeNull();
    expect(container.querySelector('[error]')).toBeNull();
    expect(getInput(container).getAttribute('aria-invalid')).toBe('true');
  });

  test('puts the id on the input', () => {
    const { container } = customRender(<DropzoneField id="upload" />);

    expect(container.querySelectorAll('#upload')).toHaveLength(1);
    expect(getInput(container).id).toBe('upload');
  });

  test('calls onChange when uncontrolled and lets the same file be chosen again', () => {
    const onChange = vi.fn();
    const { container } = customRender(<DropzoneField onChange={onChange} />);
    const input = getInput(container);

    fireEvent.change(input, { target: { files: [file] } });
    expect(onChange).toHaveBeenLastCalledWith([file]);
    expect(input.value).toBe('');
  });

  test('ignores dropped files when disabled', () => {
    const onChange = vi.fn();
    const { container, rerender } = customRender(
      <DropzoneField
        disabled
        files={[]}
        onChange={onChange}
      />,
    );
    const root = container.querySelector('[data-dragged]') as HTMLElement;

    fireEvent.drop(root, { dataTransfer: { files: [file] } });
    expect(onChange).not.toHaveBeenCalled();

    rerender(
      <TestProvider>
        <DropzoneField
          files={[]}
          onChange={onChange}
        />
      </TestProvider>,
    );
    fireEvent.drop(root, { dataTransfer: { files: [file] } });
    expect(onChange).toHaveBeenCalledWith([file]);
  });

  test('renders the classes of the SCSS module', () => {
    const { container, getByText } = customRender(
      <DropzoneField
        leftLabel="Left"
        rightLabels={['Right', <b key="node">node</b>]}
        placeholder="Placeholder"
        error="Error"
      />,
    );
    const root = container.firstElementChild!;
    const [labels, input, placeholder, error] = Array.from(root.children);

    expect(root).toHaveClass('bh-dropzone-field');
    expect(root).not.toHaveClass('bh-dropzone-field__full-width');
    expect(root).toHaveAttribute('data-dragged', 'false');
    expect(labels).toHaveClass('bh-dropzone-field__labels');
    expect(getByText('Left')).toHaveClass('bh-typography__body-m-regular');
    expect(labels.lastElementChild).toHaveClass(
      'bh-dropzone-field__right-labels',
    );
    expect(getByText('Right')).toHaveClass(
      'bh-typography__body-xs-medium',
      'bh-dropzone-field__right-label',
    );
    expect(getByText('node').tagName).toBe('B');
    expect(input).toHaveClass('bh-dropzone-field__input');
    expect(placeholder).toHaveClass('bh-dropzone-field__placeholder');
    expect(error).toBe(getByText('Error'));
    expect(error).toHaveClass(
      'bh-typography__input-md',
      'bh-dropzone-field__error-text',
    );
  });

  test('fullWidth is a class, dragging an attribute', () => {
    const { container } = customRender(<DropzoneField fullWidth />);
    const root = container.firstElementChild!;

    expect(root).toHaveClass('bh-dropzone-field__full-width');

    fireEvent.dragOver(root, { dataTransfer: { files: [] } });
    expect(root).toHaveAttribute('data-dragged', 'true');

    fireEvent.dragLeave(root);
    expect(root).toHaveAttribute('data-dragged', 'false');
  });

  test('passes className, style and DOM props to the root, the ref to the input', () => {
    const ref = createRef<HTMLInputElement>();
    const { container } = customRender(
      <DropzoneField
        ref={ref}
        className="custom"
        style={{ width: 200 }}
        data-test="dropzone"
        data-dragged="true"
      />,
    );
    const root = container.firstElementChild as HTMLDivElement;

    expect(root).toHaveClass('bh-dropzone-field', 'custom');
    expect(root.style.width).toBe('200px');
    expect(root).toHaveAttribute('data-test', 'dropzone');
    // Props come after the component's own attributes, as before
    expect(root).toHaveAttribute('data-dragged', 'true');
    expect(ref.current).toBe(getInput(container));
  });

  test('a styled() wrapper adds its class, `forwardedAs` picks the root element', () => {
    const Wrapped = styled(DropzoneField)`
      padding: 0;
    `;
    const { container } = customRender(
      <>
        <Wrapped />
        <Wrapped forwardedAs="section" />
      </>,
    );
    const [div, section] = Array.from(container.children);

    expect(div).toHaveClass('bh-dropzone-field');
    expect(div.classList.length).toBeGreaterThan(1);
    expect(section.tagName).toBe('SECTION');
    expect(section).toHaveClass('bh-dropzone-field');
    expect(section).not.toHaveAttribute('as');
    expect(section).not.toHaveAttribute('forwardedAs');
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      renderToString(
        sheet.collectStyles(
          <DropzoneField
            leftLabel="Left"
            rightLabels={['Right']}
            placeholder="Placeholder"
            error="Error"
            fullWidth
          />,
        ),
      );

      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
