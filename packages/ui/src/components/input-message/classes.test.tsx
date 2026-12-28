import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, screen } from '@testing-library/react';
import { styled } from 'styled-components';
import { customRender } from '@/ui/tests';
import { getStyledCss } from '@/ui/tests/styled-css';
import {
  IInputMessageFile,
  InputMessage,
  InputMessageFiles,
  InputMessageProps,
} from '.';
import { getInputMessageClassName } from './class-names';
import classes from './styles.module.scss';

// The classes InputMessage renders for its parts and states: what the styled
// components rendered as rules.

const fileOf = (name: string): IInputMessageFile => ({
  name,
  previewUrl: null,
  native: new File([name], name),
});

const voiceFile = {
  src: 'blob:one',
  duration: 3,
  waveData: [0.2, 0.6, 0.4],
  blob: new Blob(['voice'], { type: 'audio/webm' }),
};

function FakeResizeObserver() {
  return { observe: () => {}, disconnect: () => {} };
}

const labels = {
  placeholder: 'Message',
  attachAriaLabel: 'Attach',
  sendAriaLabel: 'Send',
  voiceAriaLabel: 'Record',
  stopVoiceAriaLabel: 'Stop recording',
  pauseVoiceAriaLabel: 'Pause',
  resumeVoiceAriaLabel: 'Resume',
  cancelEditAriaLabel: 'Cancel',
  deleteVoiceAriaLabel: 'Delete the voice',
};

const renderInput = (props: InputMessageProps = {}) => {
  const { container } = customRender(
    <InputMessage
      autoFocus={false}
      {...labels}
      {...props}
    />,
  );
  return container.querySelector<HTMLElement>('.bh-input-message')!;
};

/** The classes of the module of an element, without the prefix. */
const getClasses = (element: Element | null | undefined) =>
  [...(element?.classList ?? [])]
    .filter((name) => name.startsWith('bh-input-message'))
    .map((name) => name.replace(/^bh-input-message(__)?/, '') || 'root');

describe('InputMessage classes', () => {
  beforeEach(() => {
    // jsdom can't load the audio of a voice.
    vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {});
  });
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  test('are those of the SCSS module', () => {
    Object.entries(classes).forEach(([name, className]) => {
      expect(className).toBe(
        name === 'root' ? 'bh-input-message' : `bh-input-message__${name}`,
      );
    });

    const root = renderInput({ header: 'Header', className: 'custom' });
    const [content] = root.children;
    const [actions, main, buttons] = content.children;

    // The own classes first, so the className of a styled() wrapper wins.
    expect(root.className).toBe(
      'bh-input-message bh-input-message__interactive custom',
    );
    expect(root.children).toHaveLength(1);
    expect(getClasses(content)).toEqual(['content']);
    expect([actions, main, buttons].map(getClasses)).toEqual([
      ['actions'],
      ['main'],
      ['buttons'],
    ]);
    expect(getClasses(screen.getByText('Header'))).toEqual(['header']);
    expect(getClasses(screen.getByRole('status'))).toEqual(['status']);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  test('the state of the field: disabled wins over the others', () => {
    const state = {
      active: false,
      disabled: false,
      readOnly: false,
      dragActive: false,
    };
    const get = (changes: Partial<typeof state>) =>
      getInputMessageClassName({ ...state, ...changes })
        .split(' ')
        .slice(1)
        .map((name) => name.replace('bh-input-message__', ''));

    expect(get({})).toEqual(['interactive']);
    expect(get({ active: true })).toEqual(['interactive', 'active']);
    expect(get({ readOnly: true })).toEqual(['interactive', 'read-only']);
    expect(get({ dragActive: true })).toEqual(['interactive', 'drag-active']);
    expect(get({ disabled: true })).toEqual(['disabled']);
    expect(
      get({ active: true, disabled: true, readOnly: true, dragActive: true }),
    ).toEqual(['disabled', 'drag-active']);
  });

  test('the state follows the focus, the props and the dragged files', () => {
    const root = renderInput();
    const textarea = screen.getByPlaceholderText('Message');

    expect(getClasses(textarea)).toEqual(['text-area']);
    act(() => textarea.focus());
    expect(getClasses(root)).toContain('active');
    act(() => textarea.blur());
    expect(getClasses(root)).not.toContain('active');
    fireEvent.dragEnter(root);
    expect(getClasses(root)).toContain('drag-active');
    fireEvent.dragLeave(root);
    expect(getClasses(root)).toEqual(['root', 'interactive']);
    cleanup();

    expect(getClasses(renderInput({ textAreaDisabled: true }))).toEqual([
      'root',
      'interactive',
      'read-only',
    ]);
    // The text keeps its color when only typing is disabled.
    expect(getClasses(screen.getByPlaceholderText('Message'))).toEqual([
      'text-area',
    ]);
    cleanup();

    expect(getClasses(renderInput({ disabled: true }))).toEqual([
      'root',
      'disabled',
    ]);
    expect(getClasses(screen.getByPlaceholderText('Message'))).toEqual([
      'text-area',
      'text-area-disabled',
    ]);
  });

  test('the buttons: typed, their states are classes and attributes', () => {
    renderInput({ voice: true, uploadFileDisabled: true });
    const attach = screen.getByLabelText('Attach');
    const send = screen.getByLabelText('Send');
    const record = screen.getByLabelText('Record');

    [attach, send, record].forEach((button) =>
      expect(button).toHaveAttribute('type', 'button'),
    );
    expect(getClasses(attach.parentElement)).toEqual(['upload']);
    expect(getClasses(attach.nextElementSibling)).toEqual(['upload-input']);
    // Not `disabled`: it still takes the click.
    expect(getClasses(attach)).toEqual([
      'round-button',
      'upload-button',
      'upload-button-disabled',
    ]);
    expect(attach).toBeEnabled();
    expect(getClasses(send)).toEqual(['round-button', 'send-button']);
    expect(getClasses(record)).toEqual(['round-button', 'voice-button']);
    cleanup();

    renderInput({ onStop: () => {}, stopAriaLabel: 'Stop' });
    expect(getClasses(screen.getByLabelText('Attach'))).toEqual([
      'round-button',
      'upload-button',
    ]);
    expect(getClasses(screen.getByLabelText('Stop'))).toEqual([
      'round-button',
      'send-button',
    ]);
    expect(screen.queryByLabelText('Send')).toBeNull();
  });

  test('a warning is a Typography with an icon of its color', () => {
    renderInput({
      sendWarning: <b>Balance</b>,
      imageRequiredText: 'Image required',
    });
    const warning = screen.getByText('Image required');

    expect(warning).toHaveClass(
      'bh-typography__body-m-regular',
      'bh-input-message__warning',
    );
    expect(warning.querySelector('svg')!.style.color).toBe(
      'var(--bothub-colors-accent-primary-light)',
    );
    expect(getClasses(screen.getByText('Balance').parentElement)).toEqual([
      'warning',
    ]);
    // Over the block display of Typography, whose CSS comes first.
    expect(getComputedStyle(warning).display).toBe('flex');
  });

  test('the edited message', () => {
    const resetEdit = vi.fn();
    renderInput({
      editingProps: {
        isEditing: true,
        editingTitle: 'Editing',
        editFiles: 'photo.png',
        editString: 'Text',
        resetEdit,
      },
    });
    const title = screen.getByText('Editing');
    const files = screen.getByText('photo.png');
    const text = screen.getByText('Text');
    const cancel = screen.getByLabelText('Cancel');

    expect(title).toHaveClass('bh-typography__body-l-regular');
    expect(getClasses(title)).toEqual(['edit-title']);
    expect(getClasses(title.parentElement)).toEqual(['edit-info']);
    [files, text].forEach((element) =>
      expect(element).toHaveClass('bh-typography__body-m-regular'),
    );
    expect(getClasses(files)).toEqual(['edit-text', 'edit-files']);
    expect(getClasses(text)).toEqual(['edit-text']);
    expect(getClasses(text.parentElement)).toEqual(['edit-texts']);
    expect(getClasses(cancel)).toEqual(['edit-close']);
    expect(getClasses(cancel.parentElement)).toEqual(['edit-content']);
    expect(getClasses(cancel.parentElement!.parentElement)).toEqual(['edit']);
    // As before: a button without a type.
    expect(cancel).not.toHaveAttribute('type');
    fireEvent.click(cancel);
    expect(resetEdit).toHaveBeenCalledTimes(1);
  });

  test('the files are input chips, the rest of them in a menu', () => {
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
    const files = ['a.pdf', 'b.txt', 'c.docx', 'd.xlsx', 'e.zip'].map(fileOf);
    const { container } = customRender(<InputMessageFiles files={files} />);
    const list = container.querySelector('.bh-input-message__files')!;
    const trigger = screen.getByRole('button');

    expect(list.className).toBe('bh-input-message__files');
    expect(
      list.querySelectorAll('.bh-chip:not(.bh-chip__includes)'),
    ).toHaveLength(3);
    expect(list.firstElementChild).toHaveClass('bh-chip__input');
    expect(trigger).toHaveClass(
      'bh-button__text',
      'bh-input-message__files-trigger',
    );
    expect(trigger).toHaveTextContent('+2');

    fireEvent.click(trigger);
    const menu = document.querySelector('.bh-input-message__files-menu')!;
    expect(list.contains(menu)).toBe(false);
    expect(menu.children).toHaveLength(2);
  });

  test('the voices: a list like the files, a delete button without hover colors', () => {
    renderInput({ voiceFiles: [voiceFile] });
    const remove = screen.getByLabelText('Delete the voice');

    expect(remove).toHaveClass('bh-button__text');
    expect(remove).not.toHaveClass('bh-button__text-icon');
    expect(getClasses(remove)).toEqual(['voice-delete-button']);
    expect(getClasses(remove.parentElement)).toEqual(['voice-track']);
    expect(getClasses(remove.parentElement!.parentElement)).toEqual([
      'files',
      'voice-files',
    ]);
  });

  test('a recording: the timer, the glow of the button, pause and resume', async () => {
    class FakeMediaRecorder extends EventTarget {
      static isTypeSupported = () => true;

      state: RecordingState = 'inactive';

      start() {
        this.state = 'recording';
      }

      pause() {
        this.state = 'paused';
      }

      stop() {
        this.state = 'inactive';
      }
    }
    vi.stubGlobal('MediaRecorder', FakeMediaRecorder);
    vi.stubGlobal('navigator', {
      userAgent: 'jsdom',
      mediaDevices: { getUserMedia: async () => ({ getTracks: () => [] }) },
    });
    const root = renderInput({ voice: true });
    await act(async () => {
      fireEvent.click(screen.getByLabelText('Record'));
    });
    const time = screen.getByText('00:00');

    expect(getClasses(root)).toContain('read-only');
    expect(time).toHaveClass('bh-typography__body-s-medium');
    expect(getClasses(time)).toEqual(['voice-record-time']);
    expect(getClasses(time.previousElementSibling)).toEqual([
      'voice-record-dot',
    ]);
    expect(getClasses(time.parentElement)).toEqual(['voice-record']);
    expect(getClasses(screen.getByLabelText('Stop recording'))).toEqual([
      'round-button',
      'voice-button',
      'voice-button-recording',
    ]);

    const pause = screen.getByLabelText('Pause');
    expect(pause).toHaveClass('bh-button__text');
    expect(getClasses(pause)).toEqual(['voice-pause-button']);
    // Over the padding of a `text` Button, whose CSS comes first.
    expect(getComputedStyle(pause).padding).toContain('10px');

    fireEvent.click(pause);
    const resume = screen.getByLabelText('Resume');
    expect(getClasses(resume)).toEqual(['voice-pause-button']);
    // Two buttons, not one that changes.
    expect(resume).not.toBe(pause);
  });

  test('a styled() wrapper styles the root, the other props reach the field', () => {
    const Wrapped = styled(InputMessage).attrs({ autoComplete: 'off' })<{
      $hidden?: boolean;
    }>`
      max-width: none;

      textarea {
        max-height: 30px;
      }
    `;
    const { container } = customRender(
      <Wrapped
        autoFocus={false}
        placeholder="Message"
        $hidden
        name="message"
        style={{ color: 'red' }}
      />,
    );
    const root = container.querySelector<HTMLElement>('.bh-input-message')!;
    const textarea = screen.getByPlaceholderText('Message');

    expect(getComputedStyle(root).maxWidth).toBe('none');
    expect(getComputedStyle(textarea).maxHeight).toBe('30px');
    // `style` goes to the field; the root only has the width of the theme.
    expect(root.getAttribute('style')).toMatch(/^--bothub-chat-width: [^;]+;$/);
    expect(textarea).toHaveAttribute('name', 'message');
    expect(textarea).toHaveAttribute('autocomplete', 'off');
    expect(textarea).not.toHaveAttribute('$hidden');
    expect(textarea.style.color).toBe('red');
    expect(textarea.className).toBe('bh-input-message__text-area');
  });

  test('forwardedAs of a wrapper picks the element of the field', () => {
    const Wrapped = styled(InputMessage)``;
    const consoleError = vi.spyOn(console, 'error');
    customRender(
      <Wrapped
        {...({ forwardedAs: 'input', theme: { custom: true } } as object)}
        autoFocus={false}
        placeholder="Message"
      />,
    );
    const field = screen.getByPlaceholderText('Message');

    expect(field.tagName).toBe('INPUT');
    expect(field).not.toHaveAttribute('theme');
    expect(field).not.toHaveAttribute('as');
    expect(consoleError).not.toHaveBeenCalled();
  });

  test('renders no styled-components CSS', () => {
    expect(
      getStyledCss(
        <InputMessage
          voice
          files={['a.pdf', 'b.txt', 'c.docx', 'd.xlsx'].map(fileOf)}
          sendWarning="Warning"
          editingProps={{ isEditing: true, editString: 'Text' }}
        />,
      ),
    ).toBe('');
  });
});
