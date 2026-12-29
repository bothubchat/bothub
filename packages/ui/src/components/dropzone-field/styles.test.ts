// @vitest-environment node
import path from 'path';
import postcss from 'postcss';
import { describe, expect, test } from 'vitest';
import { standardDark } from '@/ui/theme';
// The build pipeline of the package, the one Storybook and Vitest run too.
// eslint-disable-next-line import/no-relative-packages
import { compileScss } from '../../../build/scss';

const srcPath = path.resolve(__dirname, '../..');

describe('dropzone field styles', () => {
  test('the media queries are those of the theme breakpoints, in order', async () => {
    const { css } = await compileScss(
      path.join(__dirname, 'styles.module.scss'),
      srcPath,
    );
    const queries: string[] = [];
    postcss.parse(css).walkAtRules('media', ({ params }) => {
      queries.push(params);
    });

    expect(queries).toEqual([
      `(max-width: ${standardDark.tablet.maxWidth})`,
      `(max-width: ${standardDark.mobile.maxWidth})`,
    ]);
  });

  test('the drag image is the one of the former styles', async () => {
    const { css } = await compileScss(
      path.join(__dirname, 'styles.module.scss'),
      srcPath,
    );
    let dragged = '';
    postcss.parse(css).walkRules((rule) => {
      if (rule.selector.includes('[data-dragged=true]')) {
        dragged = rule.toString();
      }
    });

    expect(dragged).toContain(':active');
    expect(dragged).toContain('rgba(28, 100, 242, 0.2)');
    expect(dragged).toContain("stroke='%231C64F2FF'");
  });
});
