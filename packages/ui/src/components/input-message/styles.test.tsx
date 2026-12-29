// @vitest-environment node
import { css } from 'styled-components';
import { describe, expect, test } from 'vitest';
import {
  compileComponentStyles,
  readMediaRules,
  readRules,
  renderAdaptiveMediaRules,
} from '@/ui/tests/compiled-styles';

describe('input-message styles', () => {
  test('the mobile rules are in the media query of the theme', async () => {
    const { css: compiled, classes } =
      await compileComponentStyles('input-message');

    expect(readMediaRules(compiled, `.${classes.root}`)).toEqual(
      renderAdaptiveMediaRules({
        merge: true,
        mobile: css`
          padding: 10px 10px 8px;
        `,
      }),
    );
    expect(
      readMediaRules(compiled, `.${classes['text-area']}`).filter(({ media }) =>
        media.includes('width'),
      ),
    ).toEqual([
      {
        media: '(max-width: 550px)',
        declarations: [
          ['font-size', expect.stringMatching(/\* 16px\).*--bothub-ui-font/)],
        ],
      },
    ]);
  });

  test('field-sizing wins over the height use-input sets inline', async () => {
    const { css: compiled, classes } =
      await compileComponentStyles('input-message');

    expect(
      readRules(compiled, `.${classes['text-area']}`).find(
        ({ media }) => media === '(field-sizing: content)',
      )?.declarations,
    ).toEqual([
      ['field-sizing', 'content'],
      ['height', 'auto !important'],
    ]);
  });

  test('a reset loaded later does not win over the focus outline', async () => {
    const { css: compiled, classes } =
      await compileComponentStyles('input-message');
    const roundButton = classes['round-button'];

    // normalize.css: `[type='button']:-moz-focusring { outline: … }` is as
    // specific as a class with a pseudo-class, so the element is there too.
    expect(readRules(compiled, `.${roundButton}:focus-visible`)).toEqual([]);
    expect(
      readRules(compiled, `button.${roundButton}:focus-visible`)[0]
        .declarations[0],
    ).toEqual([
      'outline',
      expect.stringContaining('solid var(--bothub-tokens-border-focus)'),
    ]);
  });

  test('a disabled field has no hover rule, so a styled() border color holds', async () => {
    const { css: compiled, classes } =
      await compileComponentStyles('input-message');

    expect(readRules(compiled, `.${classes.interactive}:hover`)).toEqual([
      {
        media: '',
        declarations: [['border-color', 'var(--bothub-colors-accent-primary)']],
      },
    ]);
    expect(readRules(compiled, `.${classes.root}:hover`)).toEqual([]);
    expect(readRules(compiled, `.${classes.disabled}:hover`)).toEqual([]);
  });
});
