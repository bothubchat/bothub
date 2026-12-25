import type { Locator, Page } from 'playwright-core';
import { describe, expect } from 'vitest';
import {
  checkpoint,
  getBox,
  getStyle,
  getStyles,
  getText,
  handleArg,
  hasFocus,
  leave,
  setArgs,
  settle,
  takeCalls,
  test,
} from './harness';

const phone = { width: 375, height: 800 };

const story = (name: string) => `components-message-input--${name}`;

const getParts = (page: Page) => {
  const text = page.getByRole('textbox');
  const main = text.locator('xpath=..');
  return {
    frame: main.locator('xpath=../..'),
    text,
    /** Over the text: warnings, files, the header. */
    main,
    attach: main
      .locator('xpath=preceding-sibling::div')
      .getByRole('button')
      .first(),
    fileInput: page.locator('input[type="file"]'),
    /** Sends or, while an answer is generated, stops it. */
    send: main
      .locator('xpath=following-sibling::div')
      .getByRole('button')
      .last(),
  };
};

const getBorder = async (page: Page) => {
  await settle(page);
  return getStyle(getParts(page).frame, 'border-top-color');
};

const getScroll = (locator: Locator) =>
  locator.evaluate(({ scrollTop, scrollHeight, clientHeight }) => ({
    top: scrollTop,
    canScroll: scrollHeight > clientHeight + 1,
  }));

/** Files dropped or pasted: a script can't press a file of the system. */
const createFiles = (page: Page, files: [name: string, type: string][]) =>
  page.evaluateHandle((list) => {
    const transfer = new DataTransfer();
    list.forEach(([name, type]) =>
      transfer.items.add(new File([name], name, { type })),
    );
    return transfer;
  }, files);

const pdf = (name: string): [string, string] => [name, 'application/pdf'];

describe('the field', () => {
  test('hover, focus by a click anywhere in its frame', async ({
    openStory,
  }) => {
    const page = await openStory(story('basic'), { args: 'autoFocus:!false' });
    const { frame, text } = getParts(page);
    await leave(page);
    const idle = await getBorder(page);
    await checkpoint('input-idle', frame);
    expect(await getStyle(frame, 'cursor')).toBe('text');
    await frame.hover();
    await checkpoint('input-hover', frame);
    const accent = await getBorder(page);
    expect(accent).not.toBe(idle);

    // Between the buttons, away from the text.
    const box = await getBox(frame);
    await page.mouse.click(box.x + box.width / 2, box.y + box.height - 20);
    await leave(page);
    expect(await hasFocus(text)).toBe(true);
    await checkpoint('input-focus', frame);
    expect(await getBorder(page)).toBe(accent);
    await page.mouse.click(700, 600);
    expect(await getBorder(page)).toBe(idle);
  });

  test('grows with its text up to a limit, then scrolls', async ({
    openStory,
  }) => {
    const page = await openStory(story('basic'));
    const { frame, text } = getParts(page);
    const empty = await getBox(text);
    const type = async (lines: number) => {
      await text.fill(
        Array.from({ length: lines }, (_, index) => `Строка ${index + 1}`).join(
          '\n',
        ),
      );
      await settle(page);
      return (await getBox(text)).height;
    };
    expect(await type(2)).toBe(empty.height);
    const heights = [await type(3), await type(6)];
    expect(heights[0]).toBeGreaterThan(empty.height);
    expect(heights[1]).toBeGreaterThan(heights[0]);
    expect((await getScroll(text)).canScroll).toBe(false);
    await leave(page);
    await checkpoint('input-six-lines', frame);

    const limit = await type(20);
    expect(await type(40)).toBe(limit);
    await checkpoint('input-limit', frame);
    // The end of the text, where the cursor is.
    expect((await getScroll(text)).canScroll).toBe(true);
    await text.hover();
    await page.mouse.wheel(0, -5000);
    await settle(page);
    expect((await getScroll(text)).top).toBe(0);
    await page.mouse.wheel(0, 100);
    await settle(page);
    expect((await getScroll(text)).top).toBe(100);
    await checkpoint('input-scrolled', frame);
    // No scrollbar of its own.
    expect(
      await text.evaluate(
        (node) =>
          (node as HTMLElement).offsetWidth ===
          (node as HTMLElement).clientWidth,
      ),
    ).toBe(true);
    expect(await type(0)).toBe(empty.height);
  });

  test('one long word and a phone', async ({ openStory }) => {
    const page = await openStory(story('submit-on-ctrl-enter'), phone);
    const { frame, text } = getParts(page);
    await checkpoint('input-phone', page.locator('body'));
    await text.fill(`Слово ${'длинное'.repeat(30)}`);
    await leave(page);
    await checkpoint('input-phone-text', page.locator('body'));
    expect((await getBox(frame)).width).toBe(343);
    // The word is broken: nothing to scroll sideways.
    expect(
      await text.evaluate(
        ({ scrollWidth, clientWidth }) => scrollWidth - clientWidth,
      ),
    ).toBe(0);
  });

  test('disabled: no hover, nothing to press', async ({ openStory }) => {
    const page = await openStory(story('disabled'));
    const { frame, text, send, attach } = getParts(page);
    await leave(page);
    const idle = await getBorder(page);
    await checkpoint('input-disabled', frame);
    await frame.hover({ force: true });
    expect(await getBorder(page)).toBe(idle);
    expect(await getStyle(frame, 'cursor')).toBe('not-allowed');
    expect(await text.isDisabled()).toBe(true);
    expect(await send.isDisabled()).toBe(true);
    expect(await getStyle(attach, 'opacity')).toBe('0.5');
    await attach.hover({ force: true });
    await checkpoint('input-disabled-attach', frame);
    expect(await getStyle(attach, 'cursor')).toBe('default');
  });

  test('only its text is disabled', async ({ openStory }) => {
    const page = await openStory(story('basic'), {
      args: 'textAreaDisabled:!true',
    });
    const { frame, text } = getParts(page);
    await frame.hover();
    await checkpoint('input-text-disabled', frame);
    expect(await text.isDisabled()).toBe(true);
    expect(await getStyle(frame, 'cursor')).toBe('default');
  });

  test('light theme: every part of it', async ({ openStory }) => {
    const page = await openStory(story('files'), { theme: 'light' });
    await page.getByText('photo.png').waitFor();
    await setArgs(page, {
      voice: true,
      sendAddon: '≈ 1 200 CAPS',
      sendWarning: 'Не хватает CAPS',
      editingProps: {
        isEditing: true,
        editingTitle: 'Редактирование',
        editFiles: 'report.pdf',
        editString: 'Прежний текст сообщения',
      },
    });
    const { frame, text, attach } = getParts(page);
    await text.fill('Текст');
    await attach.hover();
    await checkpoint('input-light', frame);
    await setArgs(page, { sendDisabled: true });
    await leave(page);
    await checkpoint('input-light-send-disabled', frame);
    await setArgs(page, { disabled: true });
    await checkpoint('input-light-disabled', frame);
  });
});

describe('sending', () => {
  test('Enter sends, Shift+Enter and Ctrl+Enter are new lines', async ({
    openStory,
  }) => {
    const page = await openStory(story('submit-on-enter'));
    await handleArg(page, 'onSend');
    const { text } = getParts(page);
    await page.keyboard.type('Первая');
    await page.keyboard.press('Shift+Enter');
    await page.keyboard.type('Вторая');
    await page.keyboard.press('Home');
    await page.keyboard.press('Control+Enter');
    await expect.poll(() => text.inputValue()).toBe('Первая\n\nВторая');
    // The cursor stays at the new line.
    await expect
      .poll(() =>
        text.evaluate((node) => (node as HTMLTextAreaElement).selectionStart),
      )
      .toBe(8);
    expect(await takeCalls(page)).toEqual([]);
    await page.keyboard.press('Enter');
    await expect.poll(() => text.inputValue()).toBe('');
    expect(await takeCalls(page)).toEqual(['onSend(Первая\n\nВторая)']);
  });

  test('Ctrl+Enter sends, Enter is a new line', async ({ openStory }) => {
    const page = await openStory(story('submit-on-ctrl-enter'));
    await handleArg(page, 'onSend');
    const { text, frame, attach } = getParts(page);
    await page.keyboard.type('Первая');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Shift+Enter');
    await page.keyboard.type('Третья');
    expect(await text.inputValue()).toBe('Первая\n\nТретья');
    expect(await takeCalls(page)).toEqual([]);
    // An action of the parent is next to the attach button.
    const action = attach.locator('xpath=../following-sibling::button').first();
    await action.hover();
    await checkpoint('input-action-hover', frame);
    await page.keyboard.press('Control+Enter');
    await expect.poll(() => text.inputValue()).toBe('');
    expect(await takeCalls(page)).toEqual(['onSend(Первая\n\nТретья)']);
  });

  test('the button: focus, a click; the focus returns to the text', async ({
    openStory,
  }) => {
    const page = await openStory(story('basic'));
    await handleArg(page, 'onSend');
    const { frame, text, send, attach } = getParts(page);
    await text.fill('Привет');
    await send.hover();
    await checkpoint('send-hover', frame);
    expect(await getStyle(send, 'cursor')).toBe('pointer');
    await send.click();
    await expect.poll(() => text.inputValue()).toBe('');
    expect(await takeCalls(page)).toEqual(['onSend(Привет)']);
    expect(await hasFocus(text)).toBe(true);

    await leave(page);
    await page.keyboard.press('Tab');
    expect(await hasFocus(send)).toBe(true);
    await checkpoint('send-focus', frame);
    expect(await getStyle(send, 'outline-style')).toBe('solid');
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Shift+Tab');
    expect(await hasFocus(attach)).toBe(true);
    await checkpoint('attach-focus', frame);
    expect(await getStyle(attach, 'outline-style')).toBe('solid');
  });

  test('its states: disabled, loading, generating, hidden', async ({
    openStory,
  }) => {
    const page = await openStory(story('send-addon'));
    const { frame, send } = getParts(page);
    const getLook = async () => {
      await settle(page);
      return getStyles(send, ['background-color', 'color']);
    };
    await leave(page);
    await checkpoint('send-addon', frame);
    const idle = await getLook();
    await setArgs(page, { sendDisabled: true });
    await checkpoint('send-disabled', frame);
    expect(await send.isDisabled()).toBe(true);
    expect(await getLook()).not.toEqual(idle);
    expect(await getStyle(send, 'cursor')).toBe('default');

    // Loading: disabled too, in the color of a button that works.
    await setArgs(page, { sendDisabled: false, sendLoading: true });
    await checkpoint('send-loading', frame);
    expect(await send.isDisabled()).toBe(true);
    expect(await send.getAttribute('aria-busy')).toBe('true');
    expect(await getLook()).toEqual(idle);

    await setArgs(page, { sendLoading: false });
    await handleArg(page, 'onStop');
    await setArgs(page, { stopAriaLabel: 'Остановить' });
    const stop = page.getByRole('button', { name: 'Остановить' });
    await stop.waitFor();
    await checkpoint('send-stop', frame);
    await stop.click();
    expect(await takeCalls(page)).toEqual(['onStop']);

    await setArgs(page, { hiddenSend: true });
    await stop.waitFor({ state: 'detached' });
    await checkpoint('send-hidden', frame);
    expect(await page.getByText('≈ 1 200 CAPS').count()).toBe(0);
  });

  test('a warning, the reason after an attempt to send', async ({
    openStory,
  }) => {
    const page = await openStory(story('send-warning'));
    await checkpoint('send-warning', getParts(page).frame);
    expect(
      await page.getByText('Не хватает CAPS', { exact: false }).isVisible(),
    ).toBe(true);

    const reasoned = await openStory(story('send-disabled-reason'));
    const { frame, text, main } = getParts(reasoned);
    const status = main.getByRole('status');
    const { height } = await getBox(frame);
    await reasoned.keyboard.type('Привет');
    expect(await getText(status)).toBe('');
    await reasoned.keyboard.press('Enter');
    await reasoned.getByText('Сохраняем настройки чата…').waitFor();
    await leave(reasoned);
    await checkpoint('send-reason', frame);
    // Neither sent nor broken into lines.
    expect(await text.inputValue()).toBe('Привет');
    expect((await getBox(frame)).height).toBeGreaterThan(height + 20);
    await setArgs(reasoned, { sendDisabled: false });
    await expect.poll(() => getText(status)).toBe('');
    expect((await getBox(frame)).height).toBeCloseTo(height, 0);
  });

  test('blocked for a while after it, then in focus again', async ({
    openStory,
  }) => {
    const page = await openStory(story('focus-after-sending'));
    const { text } = getParts(page);
    await text.click();
    await page.keyboard.type('Привет');
    await page.keyboard.press('Enter');
    await expect.poll(() => text.isDisabled()).toBe(true);
    await expect.poll(() => text.isDisabled()).toBe(false);
    expect(await hasFocus(text)).toBe(true);
    await page.keyboard.type('ещё');
    expect(await text.inputValue()).toBe('ещё');
  });
});

describe('files', () => {
  const getChip = (page: Page, name: string) =>
    page.getByText(name).locator('xpath=../..');

  test('the attach button asks for files, chips of them are over the text', async ({
    openStory,
  }) => {
    const page = await openStory(story('basic'), {
      args: 'deleteFileAriaLabel:Delete',
    });
    const { attach, frame, fileInput, main } = getParts(page);
    await attach.hover();
    await checkpoint('attach-hover', frame);
    const [chooser] = await Promise.all([
      page.waitForEvent('filechooser'),
      attach.click(),
    ]);
    expect(chooser.isMultiple()).toBe(true);
    const toFile = (name: string) => ({
      name,
      mimeType: 'application/octet-stream',
      buffer: Buffer.from(name),
    });
    await chooser.setFiles(
      ['отчёт за очень длинный год.pdf', 'table.xlsx', 'note.txt'].map(toFile),
    );
    await page.getByText('note.txt').waitFor();
    await leave(page);
    await checkpoint('files-three', frame);
    // The end of a long name.
    expect(await page.getByText(/^\.\.\./).innerText()).toBe(
      '...чень длинный год.pdf',
    );

    // The ones after the third go into a menu.
    await fileInput.setInputFiles(
      ['letter.docx', 'archive.zip', 'photo.pdf'].map(toFile),
    );
    const more = main.getByRole('button', { name: /^\+/ });
    await more.waitFor();
    expect(await getText(more)).toBe('+3');
    await checkpoint('files-more', frame);
    await more.click();
    await page.getByText('photo.pdf').waitFor();
    await leave(page);
    await checkpoint('files-menu', page.locator('body'));
    await page
      .getByText('archive.zip')
      .locator('xpath=../..')
      .getByRole('button')
      .click();
    await expect.poll(() => getText(more)).toBe('+2');
  });

  test('a chip: hover of its button, removal', async ({ openStory }) => {
    const page = await openStory(story('files'));
    await page.getByText('photo.png').waitFor();
    const { frame } = getParts(page);
    const photo = getChip(page, 'photo.png');
    const remove = photo.getByRole('button', { name: 'Удалить файл' });
    await leave(page);
    // A small copy of the picture, made in the page.
    await expect
      .poll(() => photo.locator('img').getAttribute('src'))
      .toContain('data:image/webp');
    await checkpoint('files-chips', frame);
    await photo.hover({ position: { x: 20, y: 10 } });
    await checkpoint('files-chip-hover', frame);
    await remove.hover();
    await checkpoint('files-chip-delete-hover', frame);
    const { height } = await getBox(frame);
    await remove.click();
    await page.getByText('photo.png').waitFor({ state: 'detached' });
    await getChip(page, 'report.pdf').getByRole('button').click();
    await page.getByText('report.pdf').waitFor({ state: 'detached' });
    await leave(page);
    await checkpoint('files-removed', frame);
    expect((await getBox(frame)).height).toBeLessThan(height - 20);
  });

  test('drag over: a fainter field, a drop adds the files', async ({
    openStory,
  }) => {
    const page = await openStory(story('basic'));
    const { frame } = getParts(page);
    const dataTransfer = await createFiles(page, [pdf('one.pdf')]);
    await frame.dispatchEvent('dragenter', { dataTransfer });
    await checkpoint('input-drag', frame);
    expect(await getStyle(frame, 'opacity')).toBe('0.85');
    await frame.dispatchEvent('dragleave', { dataTransfer });
    await settle(page);
    expect(await getStyle(frame, 'opacity')).toBe('1');
    await frame.dispatchEvent('dragenter', { dataTransfer });
    await frame.dispatchEvent('drop', { dataTransfer });
    await page.getByText('one.pdf').waitFor();
    await checkpoint('input-dropped', frame);
    expect(await getStyle(frame, 'opacity')).toBe('1');
    // The same file again isn't added twice.
    const again = await dataTransfer.evaluateHandle((transfer) => {
      transfer.items.add(new File(['two'], 'two.pdf'));
      return transfer;
    });
    await frame.dispatchEvent('drop', { dataTransfer: again });
    await page.getByText('two.pdf').waitFor();
    expect(await page.getByText('one.pdf').count()).toBe(1);
  });

  test('pasted ones, wrong ones, a limit', async ({ openStory }) => {
    const page = await openStory(story('basic'));
    await setArgs(page, { uploadFileLimit: 2, uploadFileAccept: '.pdf' });
    await handleArg(page, 'emitError');
    const { text, frame, attach, fileInput } = getParts(page);
    const paste = async (files: [string, string][]) => {
      const clipboardData = await createFiles(page, files);
      await text.evaluate((node, data) => {
        node.dispatchEvent(
          new ClipboardEvent('paste', {
            clipboardData: data,
            bubbles: true,
            cancelable: true,
          }),
        );
      }, clipboardData);
    };
    await paste([pdf('one.pdf'), ['picture.png', 'image/png']]);
    await page.getByText('one.pdf').waitFor();
    expect(await page.getByText('picture.png').count()).toBe(0);
    expect(await takeCalls(page)).toEqual(['emitError']);
    expect(await getStyle(attach, 'opacity')).toBe('1');
    await paste([pdf('two.pdf'), pdf('three.pdf')]);
    await page.getByText('two.pdf').waitFor();
    await leave(page);
    await checkpoint('files-limit', frame);
    expect(await page.getByText('three.pdf').count()).toBe(0);
    expect(await getStyle(attach, 'opacity')).toBe('0.5');
    expect(await fileInput.isDisabled()).toBe(true);
  });

  test('a disabled upload; without the button at all', async ({
    openStory,
  }) => {
    const page = await openStory(story('upload-file-disabled'));
    const { attach, frame, text } = getParts(page);
    const idle = await getStyle(attach, 'background-color');
    await attach.hover();
    await checkpoint('attach-disabled', frame);
    expect(await getStyle(attach, 'background-color')).toBe(idle);
    // The text works.
    await text.fill('Привет');
    expect(await text.inputValue()).toBe('Привет');
    await setArgs(page, { hideUploadFile: true });
    await page.locator('input[type="file"]').waitFor({ state: 'detached' });
    await leave(page);
    await checkpoint('attach-hidden', frame);
  });

  test('several videos: the warning about them', async ({ openStory }) => {
    const page = await openStory(story('basic'));
    await setArgs(page, { concatenateVideo: 'Видео будут объединены' });
    const { frame } = getParts(page);
    const dataTransfer = await createFiles(page, [
      ['one.mp4', 'video/mp4'],
      ['two.mp4', 'video/mp4'],
    ]);
    await frame.dispatchEvent('drop', { dataTransfer });
    await page.getByText('Видео будут объединены').waitFor();
    await leave(page);
    await checkpoint('files-videos', frame);
  });
});

describe('over the text', () => {
  test('a message that is being edited', async ({ openStory }) => {
    const page = await openStory(story('basic'));
    await page.evaluate(() => {
      const emit = (updatedArgs: object) =>
        window.__STORYBOOK_ADDONS_CHANNEL__.emit('updateStoryArgs', {
          storyId: new URLSearchParams(window.location.search).get('id'),
          updatedArgs,
        });
      emit({
        message: 'Новый текст',
        saveAriaLabel: 'Сохранить',
        cancelEditAriaLabel: 'Отменить',
        editingProps: {
          isEditing: true,
          editingTitle: 'Редактирование',
          editFiles: 'report.pdf, ',
          editString: 'Прежний текст '.repeat(30),
          resetEdit: () => emit({ editingProps: { isEditing: false } }),
        },
      });
    });
    const { frame, main } = getParts(page);
    const title = page.getByText('Редактирование');
    await title.waitFor();
    await leave(page);
    await checkpoint('input-editing', frame);
    expect(await page.getByRole('button', { name: 'Сохранить' }).count()).toBe(
      1,
    );
    // One line, cut at the button.
    const old = main.getByText('Прежний текст');
    expect(await getStyle(old, 'text-overflow')).toBe('ellipsis');
    const cancel = page.getByRole('button', { name: 'Отменить' });
    const [oldBox, cancelBox] = await Promise.all([
      getBox(old),
      getBox(cancel),
    ]);
    expect(oldBox.x + oldBox.width).toBeLessThanOrEqual(cancelBox.x);
    await page.setViewportSize(phone);
    await checkpoint('input-editing-phone', page.locator('body'));
    await cancel.click();
    await title.waitFor({ state: 'detached' });
  });

  test('a header: clicks in it leave the focus alone', async ({
    openStory,
  }) => {
    const page = await openStory(story('with-header'), {
      args: 'autoFocus:!false',
    });
    const { frame, text, main } = getParts(page);
    const slot = page.getByRole('button', { name: 'Первый кадр' });
    const header = slot.locator('xpath=../..');
    await leave(page);
    await checkpoint('input-header', frame);
    await slot.click();
    const box = await getBox(header);
    await page.mouse.click(box.x + box.width - 20, box.y + box.height / 2);
    expect(await hasFocus(text)).toBe(false);
    expect(await getStyle(header, 'cursor')).toBe('default');
    expect(box.width).toBe((await getBox(main)).width);
    await text.click();
    expect(await hasFocus(text)).toBe(true);
  });

  test('recorded voices: players, removal', async ({ openStory }) => {
    const page = await openStory(story('voice-files'), {
      args: 'deleteVoiceAriaLabel:Delete',
    });
    await handleArg(page, 'onVoiceFilesChange');
    const { frame } = getParts(page);
    await leave(page);
    await checkpoint('voices', frame);
    expect(
      await page
        .getByText('Голосовые будут объединены в одно сообщение')
        .isVisible(),
    ).toBe(true);
    const remove = page.getByRole('button', { name: 'Delete' });
    expect(await remove.count()).toBe(2);
    const icon = remove.first().locator('path').first();
    const idle = await getStyle(icon, 'fill');
    await remove.first().hover();
    await checkpoint('voices-delete-hover', frame);
    expect(await getStyle(icon, 'fill')).not.toBe(idle);
    await remove.first().click();
    expect(await takeCalls(page)).toEqual(['onVoiceFilesChange']);
    // Two of the width of a phone.
    await page.setViewportSize(phone);
    await leave(page);
    await checkpoint('voices-phone', page.locator('body'));
  });
});

describe('a voice message', () => {
  /**
   * A microphone that is silent, and a recording that can't be decoded: the
   * field then draws a flat wave without a duration, the same in every run.
   */
  const stubMicrophone = (page: Page) =>
    page.evaluate(() => {
      navigator.mediaDevices.getUserMedia = () =>
        Promise.resolve(
          new AudioContext().createMediaStreamDestination().stream,
        );
      const fail = () => Promise.reject(new Error('Not decoded'));
      AudioContext.prototype.decodeAudioData = fail;
      OfflineAudioContext.prototype.decodeAudioData = fail;
    });

  test('record, pause, go on, stop, remove', async ({ openStory }) => {
    // The clock stands still, so does the time of the recording.
    const page = await openStory(story('voice'), {
      now: '2026-01-01T09:00:00',
    });
    await setArgs(page, {
      voiceAriaLabel: 'Записать',
      stopVoiceAriaLabel: 'Закончить',
      pauseVoiceAriaLabel: 'Пауза',
      resumeVoiceAriaLabel: 'Продолжить',
      deleteVoiceAriaLabel: 'Удалить',
      sendAriaLabel: 'Отправить',
    });
    await stubMicrophone(page);
    const { frame } = getParts(page);
    const getButton = (name: string) => page.getByRole('button', { name });
    const record = getButton('Записать');
    await record.hover();
    await checkpoint('voice-hover', frame);
    expect(await record.getAttribute('aria-pressed')).toBe('false');
    await record.click();
    const stop = getButton('Закончить');
    await stop.waitFor();
    await leave(page);
    await checkpoint('voice-recording', frame);
    expect(await stop.getAttribute('aria-pressed')).toBe('true');
    expect(await page.getByText('00:00').isVisible()).toBe(true);
    // Nothing to send yet, the glow is around the button.
    expect(await getButton('Отправить').count()).toBe(0);
    expect(await getStyle(stop, 'opacity', '::before')).toBe('1');
    expect(await getStyle(frame, 'cursor')).toBe('default');

    await getButton('Пауза').hover();
    await checkpoint('voice-pause-hover', frame);
    await getButton('Пауза').click();
    await getButton('Продолжить').waitFor();
    await leave(page);
    await checkpoint('voice-paused', frame);
    await getButton('Продолжить').click();
    await getButton('Пауза').waitFor();
    await stop.click();
    await getButton('Удалить').waitFor();
    await leave(page);
    await checkpoint('voice-recorded', frame);
    expect(await getButton('Отправить').count()).toBe(1);
    await getButton('Удалить').click();
    await getButton('Удалить').waitFor({ state: 'detached' });
  });

  test('without a permission nothing changes', async ({ openStory }) => {
    const page = await openStory(story('voice'));
    const { frame } = getParts(page);
    const record = page.locator('button[aria-pressed]');
    await record.click();
    await leave(page);
    await checkpoint('voice-no-microphone', frame);
    expect(await record.getAttribute('aria-pressed')).toBe('false');
    await setArgs(page, { sendDisabled: true });
    await expect.poll(() => record.isDisabled()).toBe(true);
    await record.hover({ force: true });
    await checkpoint('voice-disabled', frame);
  });
});
