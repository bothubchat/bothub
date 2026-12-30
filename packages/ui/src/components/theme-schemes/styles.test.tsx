// @vitest-environment node
import { describe, expect, test } from 'vitest';
import {
  compileComponentStyles,
  readMediaRules,
  getAdaptiveMediaRules,
} from '@/ui/tests/compiled-styles';

describe('theme-schemes styles', () => {
  test('the media queries and their rules', async () => {
    const list = await compileComponentStyles('theme-schemes');
    const section = await compileComponentStyles('theme-schemes/section');

    expect(readMediaRules(list.css, `.${list.classes.root}`)).toEqual(
      getAdaptiveMediaRules({
        variant: 'dashboard',
        tablet: 'flex-direction: row;',
      }),
    );
    expect(readMediaRules(section.css, `.${section.classes.buttons}`)).toEqual(
      getAdaptiveMediaRules({
        variant: 'dashboard',
        desktop: 'margin-left: 34px;',
      }),
    );
  });
});
