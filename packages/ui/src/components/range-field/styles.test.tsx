// @vitest-environment node
import { describe, expect, test } from 'vitest';
import { scaleValue } from '@/ui/styles/scale/static';
import {
  compileComponentStyles,
  getAdaptiveMediaRules,
  readMediaRules,
  readRules,
} from '@/ui/tests/compiled-styles';

describe('range field styles', () => {
  test('the thumb is larger up to the width of a tablet', async () => {
    const { css, classes } = await compileComponentStyles('range-field');
    const selector = `.${classes.thumb}`;

    expect(readRules(css, selector)[0].declarations).toEqual(
      expect.arrayContaining([
        ['width', scaleValue('width', '16px')],
        ['height', scaleValue('height', '16px')],
      ]),
    );
    expect(readMediaRules(css, selector)).toEqual(
      getAdaptiveMediaRules({
        merge: true,
        tablet: 'width: 20px; height: 20px;',
      }),
    );
  });

  test('the track rules select the class RangeField gives the track', async () => {
    const { css, classes } = await compileComponentStyles('range-field');

    expect(readRules(css, `.${classes.range} .custom-track`)).toHaveLength(1);
    expect(
      readRules(css, `.${classes['range-disabled']} .custom-track`),
    ).toEqual([
      {
        media: '',
        declarations: [['background', 'var(--bothub-colors-gray-scale-gray1)']],
      },
    ]);
  });
});
