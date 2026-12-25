// @vitest-environment node
import { css } from 'styled-components';
import { describe, expect, test } from 'vitest';
import {
  compileComponentStyles,
  readMediaRules,
  renderAdaptiveMediaRules,
} from '@/ui/tests/compiled-styles';

describe('theme-schemes styles', () => {
  test('the media queries and their rules are those adaptive() rendered', async () => {
    const list = await compileComponentStyles('theme-schemes');
    const section = await compileComponentStyles('theme-schemes/section');

    // The adaptive() calls of the former ThemeSchemesStyled and
    // ThemeSchemeSectionButtons.
    expect(readMediaRules(list.css, `.${list.classes.root}`)).toEqual(
      renderAdaptiveMediaRules({
        variant: 'dashboard',
        tablet: css`
          flex-direction: row;
        `,
      }),
    );
    expect(readMediaRules(section.css, `.${section.classes.buttons}`)).toEqual(
      renderAdaptiveMediaRules({
        variant: 'dashboard',
        desktop: css`
          margin-left: 34px;
        `,
      }),
    );
  });
});
