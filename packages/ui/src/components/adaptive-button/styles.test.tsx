// @vitest-environment node
import { describe, expect, test } from 'vitest';
import {
  compileComponentStyles,
  getAdaptiveMediaRules,
  readMediaRules,
} from '@/ui/tests/compiled-styles';

describe('adaptive button styles', () => {
  test('only the icon on a phone, no tooltip on other screens', async () => {
    const { css, classes } = await compileComponentStyles('adaptive-button');
    const mediaRules = (selector: string) => readMediaRules(css, selector);

    expect(mediaRules(`.${classes.root} .bh-button__label`)).toEqual(
      getAdaptiveMediaRules({ mobile: 'display: none;' }),
    );
    (
      [
        ['icon-small', '10px'],
        ['icon-md', '14px'],
        ['flat', '0px'],
      ] as const
    ).forEach(([name, padding]) => {
      expect(mediaRules(`.${classes[name]}`), name).toEqual(
        getAdaptiveMediaRules({ mobile: `padding: ${padding};` }),
      );
    });
    expect(mediaRules(`.${classes.tooltip}`)).toEqual(
      getAdaptiveMediaRules({
        desktop: 'display: none;',
        tablet: 'display: none;',
      }),
    );
  });
});
