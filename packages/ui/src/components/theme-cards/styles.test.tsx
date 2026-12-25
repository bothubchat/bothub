// @vitest-environment node
import { css } from 'styled-components';
import { describe, expect, test } from 'vitest';
import {
  compileComponentStyles,
  readMediaRules,
  renderAdaptiveMediaRules,
} from '@/ui/tests/compiled-styles';

describe('theme-cards styles', () => {
  test('the media queries and their rules are those adaptive() rendered', async () => {
    const list = await compileComponentStyles('theme-cards');
    const card = await compileComponentStyles('theme-cards/theme-card');

    // The adaptive() calls of the former ThemeCardsStyled and ThemeCardImage.
    expect(readMediaRules(list.css, `.${list.classes.root}`)).toEqual(
      renderAdaptiveMediaRules({
        variant: 'dashboard',
        mobile: css`
          flex-direction: column;
        `,
      }),
    );
    const image = readMediaRules(card.css, `.${card.classes.image}`);
    expect(image).toHaveLength(2);
    expect(image).toEqual(
      renderAdaptiveMediaRules({
        tablet: css`
          height: 180px;
        `,
        mobile: css`
          height: 140px;
        `,
      }),
    );
  });
});
