// @vitest-environment node
import { describe, expect, test } from 'vitest';
import {
  compileComponentStyles,
  readMediaRules,
  getAdaptiveMediaRules,
} from '@/ui/tests/compiled-styles';

describe('theme-preview styles', () => {
  test('the picture of a screen is shown at its widths', async () => {
    const { css: compiled, classes } =
      await compileComponentStyles('theme-preview');

    (['desktop', 'tablet', 'mobile'] as const).forEach((screen) => {
      const expected = getAdaptiveMediaRules({
        variant: 'dashboard',
        desktop: `display: ${screen === 'desktop' ? 'flex' : 'none'};`,
        tablet: `display: ${screen === 'tablet' ? 'flex' : 'none'};`,
        mobile: `display: ${screen === 'mobile' ? 'flex' : 'none'};`,
      });

      expect(expected).toHaveLength(3);
      expect(readMediaRules(compiled, `.${classes[screen]}`), screen).toEqual(
        expected,
      );
    });
  });
});
