// @vitest-environment node
import { describe, expect, test } from 'vitest';
import {
  compileComponentStyles,
  readMediaRules,
  getAdaptiveMediaRules,
} from '@/ui/tests/compiled-styles';

describe('theme-cards styles', () => {
  test('the media queries and their rules', async () => {
    const list = await compileComponentStyles('theme-cards');
    const card = await compileComponentStyles('theme-cards/theme-card');

    expect(readMediaRules(list.css, `.${list.classes.root}`)).toEqual(
      getAdaptiveMediaRules({
        variant: 'dashboard',
        mobile: 'flex-direction: column;',
      }),
    );
    const image = readMediaRules(card.css, `.${card.classes.image}`);
    expect(image).toHaveLength(2);
    expect(image).toEqual(
      getAdaptiveMediaRules({
        tablet: 'height: 180px;',
        mobile: 'height: 140px;',
      }),
    );
  });
});
