// @vitest-environment node
import { css } from 'styled-components';
import { describe, expect, test } from 'vitest';
import {
  compileComponentStyles,
  readMediaRules,
  renderAdaptiveMediaRules,
} from '@/ui/tests/compiled-styles';

describe('theme-preview styles', () => {
  test('the picture of a screen is shown at the widths adaptive() had', async () => {
    const { css: compiled, classes } =
      await compileComponentStyles('theme-preview');

    (['desktop', 'tablet', 'mobile'] as const).forEach((screen) => {
      // The adaptive() call of the former ThemePreviewScreenVersion.
      const former = renderAdaptiveMediaRules({
        variant: 'dashboard',
        desktop: css`
          display: ${screen === 'desktop' ? 'flex' : 'none'};
        `,
        tablet: css`
          display: ${screen === 'tablet' ? 'flex' : 'none'};
        `,
        mobile: css`
          display: ${screen === 'mobile' ? 'flex' : 'none'};
        `,
      });

      expect(former).toHaveLength(3);
      expect(readMediaRules(compiled, `.${classes[screen]}`), screen).toEqual(
        former,
      );
    });
  });
});
