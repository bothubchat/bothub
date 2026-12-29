import type { Locator, Page } from 'playwright-core';
import { describe, expect } from 'vitest';
import {
  checkpoint,
  getBox,
  getCenter,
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

const blockProperties = ['background-color', 'border-top-color'] as const;

const getBlockLook = async (block: Locator) => {
  await settle(block.page());
  return getStyles(block, blockProperties);
};

describe('TextField', () => {
  const getParts = (page: Page) => {
    const input = page.getByRole('textbox').or(page.getByRole('searchbox'));
    // The bordered block is a label around the input, the field around both.
    const block = page.locator('label').filter({ has: input });
    return { input, block, field: block.locator('..') };
  };

  ['basic', 'secondary', 'start-icon', 'end-icon'].forEach((story) => {
    test(`${story}: hover, focus, typing`, async ({ openStory }) => {
      const page = await openStory(`ui-components-fields-text--${story}`);
      const { input, block, field } = getParts(page);
      const idle = await getBlockLook(block);
      const placeholder = await getStyle(input, 'color', '::placeholder');
      await checkpoint(`text-${story}-idle`, field);

      await block.hover();
      expect((await getBlockLook(block))['border-top-color']).not.toBe(
        idle['border-top-color'],
      );
      await checkpoint(`text-${story}-hover`, field);

      // The whole block is the target, not only the input.
      const { x, y, height } = await getBox(block);
      await page.mouse.click(x + 5, y + height / 2);
      expect(await hasFocus(input)).toBe(true);
      await leave(page);
      expect((await getBlockLook(block))['border-top-color']).not.toBe(
        idle['border-top-color'],
      );
      expect(await getStyle(input, 'color', '::placeholder')).not.toBe(
        placeholder,
      );
      await checkpoint(`text-${story}-focus`, field);

      await page.keyboard.type('Привет, world');
      expect(await input.inputValue()).toBe('Привет, world');
      await checkpoint(`text-${story}-typed`, field);

      await input.blur();
      expect(await getBlockLook(block)).toEqual(idle);
    });
  });

  ['clearable', 'search'].forEach((story) => {
    test(`${story}: the clear button`, async ({ openStory }) => {
      const page = await openStory(`ui-components-fields-text--${story}`);
      const { input, field } = getParts(page);
      const clear = field.locator('button');
      await handleArg(page, 'onValueChange', 'value');
      await input.focus();
      expect(await clear.count()).toBe(0);

      await page.keyboard.type('ab');
      await clear.waitFor();
      await expect.poll(() => input.inputValue()).toBe('ab');
      await checkpoint(`text-${story}-value`, field);

      // Shown on hover and focus only.
      await input.blur();
      expect(await getStyle(clear, 'visibility')).toBe('hidden');
      await checkpoint(`text-${story}-value-blurred`, field);
      await input.hover();
      expect(await getStyle(clear, 'visibility')).toBe('visible');

      await clear.click();
      await expect.poll(() => input.inputValue()).toBe('');
      await clear.waitFor({ state: 'detached' });
      expect(await takeCalls(page)).toEqual([
        'onValueChange(a)',
        'onValueChange(ab)',
        'onValueChange()',
      ]);
    });
  });

  test('number: letters are ignored, arrows step', async ({ openStory }) => {
    const page = await openStory('ui-components-fields-text--number');
    const input = page.getByRole('spinbutton');
    await input.focus();
    await page.keyboard.type('a1b2');
    expect(await input.inputValue()).toBe('12');
    await page.keyboard.press('ArrowUp');
    expect(await input.inputValue()).toBe('13');
    await checkpoint('text-number-typed', input.locator('xpath=../..'));
  });

  test('password: the eye shows and hides it', async ({ openStory }) => {
    const page = await openStory('ui-components-fields-text--basic', {
      args: 'type:password;value:secret',
    });
    const input = page.locator('input');
    const eye = page.getByRole('button');
    expect(await input.getAttribute('type')).toBe('password');
    await checkpoint('text-password-hidden', input.locator('xpath=../..'));
    await eye.click();
    expect(await input.getAttribute('type')).toBe('text');
    expect(await eye.getAttribute('aria-pressed')).toBe('true');
    await checkpoint('text-password-shown', input.locator('xpath=../..'));
    await eye.click();
    expect(await input.getAttribute('type')).toBe('password');
  });

  test('color: the swatch follows the typed value', async ({ openStory }) => {
    const page = await openStory('ui-components-fields-text--color');
    const { input, block, field } = getParts(page);
    const swatch = block.locator('label span');
    await handleArg(page, 'onValueChange', 'value');
    expect(await getStyle(swatch, 'background-color')).toBe('rgb(0, 0, 0)');

    await input.fill('#1c64f2');
    await expect
      .poll(() => getStyle(swatch, 'background-color'))
      .toBe('rgb(28, 100, 242)');
    await checkpoint('text-color-typed', field);

    // Not a color: no swatch.
    await input.fill('#1c64f');
    await swatch.waitFor({ state: 'detached' });
  });

  test('error: the border and the text, kept in focus', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-fields-text--error');
    const { input, block, field } = getParts(page);
    const error = page.getByText('Error message');
    const errorColor = await getStyle(error, 'color');
    expect(await error.isVisible()).toBe(true);
    expect(await input.getAttribute('aria-invalid')).toBe('true');
    expect(await input.getAttribute('aria-describedby')).toBe(
      await error.getAttribute('id'),
    );
    expect(await getStyle(block, 'border-top-color')).toBe(errorColor);

    await input.click();
    expect((await getBlockLook(block))['border-top-color']).toBe(errorColor);
    await checkpoint('text-error-focus', field);

    await setArgs(page, { error: '' });
    await error.waitFor({ state: 'detached' });
    expect((await getBlockLook(block))['border-top-color']).not.toBe(
      errorColor,
    );
  });

  test('disabled: not focused, not typed into, no hover look', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-fields-text--disabled');
    const { input, block, field } = getParts(page);
    const idle = await getBlockLook(block);
    expect(await input.isDisabled()).toBe(true);
    expect(await getStyle(block, 'cursor')).toBe('not-allowed');

    await block.click({ force: true });
    await page.keyboard.press('Tab');
    expect(await hasFocus(input)).toBe(false);
    await page.keyboard.type('text');
    expect(await input.inputValue()).toBe('');
    expect(await getBlockLook(block)).toEqual(idle);
    await checkpoint('text-disabled-hover', field);
  });

  test('help: the tooltip of the label', async ({ openStory }) => {
    const page = await openStory('ui-components-fields-text--help');
    const help = page.getByRole('button');
    await help.hover();
    const tooltip = page.getByRole('tooltip');
    await tooltip.waitFor();
    await checkpoint('text-help-hover', page.locator('body'));
    expect(await getText(tooltip)).toBe('Help');
    await leave(page);
    await tooltip.waitFor({ state: 'detached' });
  });
});

describe('TextAreaField', () => {
  const getParts = (page: Page) => {
    const input = page.getByRole('textbox');
    const block = input.locator('..');
    return { input, block, field: block.locator('..') };
  };

  test('hover, focus, typing', async ({ openStory }) => {
    const page = await openStory('ui-components-fields-textarea--basic');
    const { input, block, field } = getParts(page);
    const idle = await getBlockLook(block);
    await checkpoint('textarea-idle', field);

    await block.hover();
    expect(await getBlockLook(block)).not.toEqual(idle);
    await checkpoint('textarea-hover', field);

    await input.click();
    await leave(page);
    expect(await hasFocus(input)).toBe(true);
    expect(await getBlockLook(block)).not.toEqual(idle);
    await checkpoint('textarea-focus', field);

    const text = Array.from({ length: 12 }, (_, line) => `line ${line}`);
    await input.fill(text.join('\n'));
    await page.keyboard.press('Enter');
    await page.keyboard.type('the end');
    expect(await input.inputValue()).toBe([...text, 'the end'].join('\n'));
    // Longer than the field: it scrolls inside, the caret stays in view.
    expect(await input.evaluate(({ scrollTop }) => scrollTop)).toBeGreaterThan(
      0,
    );
    await checkpoint('textarea-typed', field);

    await input.blur();
    expect(await getBlockLook(block)).toEqual(idle);
  });

  test('glow', async ({ openStory }) => {
    const page = await openStory('ui-components-fields-textarea--basic');
    const { block, field } = getParts(page);
    const idle = await getBlockLook(block);
    await setArgs(page, { glow: true });
    await settle(page);
    const glow = await getBlockLook(block);
    expect(glow['border-top-color']).not.toBe(idle['border-top-color']);
    expect(glow['background-color']).not.toBe(idle['background-color']);
    await checkpoint('textarea-glow', field);
  });

  test('error', async ({ openStory }) => {
    const page = await openStory('ui-components-fields-textarea--error');
    const { input, block, field } = getParts(page);
    const error = page.getByText('Error message');
    const errorColor = await getStyle(error, 'color');
    expect(await input.getAttribute('aria-invalid')).toBe('true');
    expect(await getStyle(block, 'border-top-color')).toBe(errorColor);
    await input.click();
    expect((await getBlockLook(block))['border-top-color']).toBe(errorColor);
    await checkpoint('textarea-error-focus', field);
  });

  test('disabled: not focused, not typed into, no hover look', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-fields-textarea--disabled');
    const { input, block, field } = getParts(page);
    const idle = await getBlockLook(block);
    await block.click({ force: true });
    await page.keyboard.press('Tab');
    expect(await hasFocus(input)).toBe(false);
    await page.keyboard.type('text');
    expect(await input.inputValue()).toBe('');
    expect(await getBlockLook(block)).toEqual(idle);
    await checkpoint('textarea-disabled-hover', field);
  });
});

describe('RangeField', () => {
  const getParts = (page: Page) => {
    const handle = page.getByRole('slider');
    const thumb = handle.locator('..');
    const slider = thumb.locator('..');
    return { handle, thumb, slider, field: slider.locator('..') };
  };
  const getValue = async (handle: Locator) =>
    Number(await handle.getAttribute('aria-valuenow'));
  // The colored part to the left of the thumb.
  const getTrack = (slider: Locator) =>
    slider.locator('xpath=./*[contains(@style, "width")]').first();

  test('keyboard: arrows, Home and End', async ({ openStory }) => {
    const page = await openStory('ui-components-fields-range--label');
    const { handle, thumb, slider, field } = getParts(page);
    await checkpoint('range-idle', field);
    await page.keyboard.press('Tab');
    expect(await hasFocus(handle)).toBe(true);
    await checkpoint('range-focus', field);

    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    expect(await getValue(handle)).toBeCloseTo(0.2, 5);
    await page.keyboard.press('End');
    expect(await getValue(handle)).toBe(100);
    await checkpoint('range-end', field);
    const [trackBox, thumbBox, sliderBox] = await Promise.all([
      getBox(getTrack(slider)),
      getBox(thumb),
      getBox(slider),
    ]);
    // The track fills the slider up to the thumb.
    expect(trackBox.x).toBeCloseTo(sliderBox.x, 0);
    expect(trackBox.x + trackBox.width).toBeCloseTo(thumbBox.x, 0);
    expect(thumbBox.x + thumbBox.width).toBeCloseTo(
      sliderBox.x + sliderBox.width,
      0,
    );
    await page.keyboard.press('Home');
    expect(await getValue(handle)).toBe(0);
  });

  test('mouse: a click and a drag move the thumb', async ({ openStory }) => {
    const page = await openStory('ui-components-fields-range--label');
    const { handle, thumb, slider, field } = getParts(page);
    const box = await getBox(slider);
    const { y } = getCenter(box);

    await page.mouse.click(box.x + box.width / 4, y);
    expect(await getValue(handle)).toBeCloseTo(25, 0);

    // The mouse is over the thumb: its tooltip shows the value.
    const start = getCenter(await getBox(handle));
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2, y, { steps: 5 });
    await page.mouse.move(box.x + box.width * 0.75, y, { steps: 5 });
    const tooltip = page.getByRole('tooltip');
    await tooltip.waitFor();
    await checkpoint('range-drag', page.locator('body'));
    const value = await getValue(handle);
    expect(value).toBeCloseTo(75, 0);
    expect(await getText(tooltip)).toBe(String(value));
    expect(getCenter(await getBox(thumb)).x).toBeGreaterThan(
      box.x + box.width / 2,
    );

    await page.mouse.up();
    await leave(page);
    await tooltip.waitFor({ state: 'detached' });
    expect(await getValue(handle)).toBe(value);
    await checkpoint('range-dragged', field);
  });

  test('formatted value follows the slider', async ({ openStory }) => {
    const page = await openStory('ui-components-fields-range--formatted-value');
    const { handle, field } = getParts(page);
    const formatted = page.getByText(/символов \//);
    await handle.focus();
    await page.keyboard.press('End');
    expect(await getText(formatted)).toContain('7200 - 14400 символов');
    await checkpoint('range-formatted-end', field);
    await page.keyboard.press('Home');
    expect(await getText(formatted)).toContain('600 - 1200 символов');
  });

  test('error', async ({ openStory }) => {
    const page = await openStory('ui-components-fields-range--error');
    const { field } = getParts(page);
    expect(await page.getByText('Error message').isVisible()).toBe(true);
    await checkpoint('range-error', field);
  });

  test('disabled: not focused, not moved', async ({ openStory }) => {
    const page = await openStory('ui-components-fields-range--disabled');
    const { handle, slider, field } = getParts(page);
    expect(await getValue(handle)).toBe(50);
    expect(await getStyle(slider, 'cursor')).toBe('not-allowed');
    const box = await getBox(slider);
    await page.mouse.click(box.x + box.width * 0.9, getCenter(box).y);
    await page.keyboard.press('Tab');
    expect(await hasFocus(handle)).toBe(false);
    await page.keyboard.press('ArrowRight');
    expect(await getValue(handle)).toBe(50);
    expect(await page.getByRole('tooltip').count()).toBe(0);
    await checkpoint('range-disabled-hover', field);
  });
});

const toFile = (name: string) => ({
  name,
  mimeType: 'text/plain',
  buffer: Buffer.from(name),
});

describe('FileField', () => {
  const getParts = (page: Page) => {
    const input = page.locator('input[type="file"]');
    const block = input.locator('..');
    return { input, block, field: block.locator('..') };
  };

  test('choosing files shows them, their buttons remove them', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-fields-file--basic');
    const { block, field } = getParts(page);
    const placeholder = page.getByText('Загрузить файлы');
    const idle = await getBlockLook(block);
    await checkpoint('file-idle', field);
    await block.hover();
    expect(await getBlockLook(block)).not.toEqual(idle);
    await checkpoint('file-hover', field);

    const chooserPromise = page.waitForEvent('filechooser');
    await block.click();
    const chooser = await chooserPromise;
    expect(chooser.isMultiple()).toBe(true);
    await chooser.setFiles(
      ['notes.txt', 'a-very-long-name-of-a-report.pdf'].map(toFile),
    );
    await page.getByText('notes.txt').waitFor();
    // Only the end of a long name.
    expect(await page.getByText('...me-of-a-report.pdf').isVisible()).toBe(
      true,
    );
    expect(await placeholder.count()).toBe(0);
    await leave(page);
    await checkpoint('file-chosen', field);

    await block.locator('button').first().click();
    await page.getByText('notes.txt').waitFor({ state: 'detached' });
    await block.locator('button').first().click();
    await placeholder.waitFor();
  });

  test('disable-multiple: keeps the first file only', async ({ openStory }) => {
    const page = await openStory('ui-components-fields-file--disable-multiple');
    const { input, field } = getParts(page);
    await input.setInputFiles(['one.txt', 'two.docx'].map(toFile));
    await page.getByText('one.txt').waitFor();
    expect(await page.getByText('two.docx').count()).toBe(0);
    await input.setInputFiles(['three.xlsx'].map(toFile));
    await page.getByText('three.xlsx').waitFor();
    expect(await page.getByText('one.txt').count()).toBe(0);
    await checkpoint('file-single-chosen', field);
  });

  test('keyboard focus', async ({ openStory }) => {
    const page = await openStory('ui-components-fields-file--basic');
    const { input, block, field } = getParts(page);
    const idle = await getBlockLook(block);
    await page.keyboard.press('Tab');
    expect(await hasFocus(input)).toBe(true);
    expect(await getBlockLook(block)).not.toEqual(idle);
    await checkpoint('file-focus', field);
  });

  test('error: the text and the border, no hover look', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-fields-file--error');
    const { block, field } = getParts(page);
    const error = page.getByText('Произошла ошибка');
    const color = await getStyle(error, 'color');
    expect(await getStyle(block, 'border-top-color')).toBe(color);
    await block.hover();
    expect((await getBlockLook(block))['border-top-color']).toBe(color);
    await checkpoint('file-error-hover', field);
  });

  test('disabled: opens no file chooser, not focused', async ({
    openStory,
  }) => {
    const page = await openStory('ui-components-fields-file--disabled');
    const { input, block, field } = getParts(page);
    let choosers = 0;
    page.on('filechooser', () => {
      choosers += 1;
    });
    const idle = await getBlockLook(block);
    await block.click({ force: true });
    await page.keyboard.press('Tab');
    expect(await hasFocus(input)).toBe(false);
    expect(await getBlockLook(block)).toEqual(idle);
    await checkpoint('file-disabled-hover', field);
    expect(choosers).toBe(0);
  });

  test('closed: a square with the icon', async ({ openStory }) => {
    const page = await openStory('ui-components-fields-file--closed');
    const { block, field } = getParts(page);
    expect(await page.getByText('Загрузить файлы').count()).toBe(0);
    const { width, height } = await getBox(field);
    expect(width).toBeCloseTo(height, 0);
    await block.hover();
    await checkpoint('file-closed-hover', field);
  });
});

describe('DropzoneField', () => {
  const getParts = (page: Page) => {
    const input = page.locator('input[type="file"]');
    return { input, field: input.locator('..') };
  };
  const getLook = async (field: Locator) => {
    await settle(field.page());
    return getStyles(field, ['background-color', 'background-image']);
  };

  test('choosing files with a click', async ({ openStory }) => {
    const page = await openStory('ui-components-fields-dropzone--default');
    const { field } = getParts(page);
    await checkpoint('dropzone-idle', field);
    const chooserPromise = page.waitForEvent('filechooser');
    await field.click();
    const chooser = await chooserPromise;
    expect(chooser.isMultiple()).toBe(true);
    await chooser.setFiles([toFile('notes.txt')]);
  });

  test('dragging a file over it highlights it', async ({ openStory }) => {
    const page = await openStory('ui-components-fields-dropzone--default');
    const { field } = getParts(page);
    const idle = await getLook(field);
    const dataTransfer = await page.evaluateHandle(() => {
      const transfer = new DataTransfer();
      transfer.items.add(new File(['text'], 'notes.txt'));
      return transfer;
    });

    await field.dispatchEvent('dragover', { dataTransfer });
    expect(await field.getAttribute('data-dragged')).toBe('true');
    const dragged = await getLook(field);
    expect(dragged['background-color']).not.toBe(idle['background-color']);
    expect(dragged['background-image']).not.toBe(idle['background-image']);
    await checkpoint('dropzone-dragged', field);

    await field.dispatchEvent('dragleave', { dataTransfer });
    expect(await field.getAttribute('data-dragged')).toBe('false');
    expect(await getLook(field)).toEqual(idle);

    await field.dispatchEvent('dragover', { dataTransfer });
    await field.dispatchEvent('drop', { dataTransfer });
    expect(await field.getAttribute('data-dragged')).toBe('false');
    expect(await getLook(field)).toEqual(idle);
  });

  test('pressed', async ({ openStory }) => {
    const page = await openStory('ui-components-fields-dropzone--default');
    const { field } = getParts(page);
    const idle = await getLook(field);
    await field.hover();
    await page.mouse.down();
    expect(await getLook(field)).not.toEqual(idle);
    await checkpoint('dropzone-pressed', field);
  });
});
