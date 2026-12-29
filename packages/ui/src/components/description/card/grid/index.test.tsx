import path from 'path';
import postcss from 'postcss';
import { describe, test, expect, afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet, styled } from 'styled-components';
import { customRender } from '@/ui/tests';
import { DescriptionCardGrid } from './index';
import classes from './styles.module.scss';

describe('DescriptionCardGrid', () => {
  afterEach(() => {
    cleanup();
  });

  test('a common column count is a class, another one a custom property', () => {
    expect(classes).toEqual({
      root: 'bh-description-card-grid',
      'columns-1': 'bh-description-card-grid__columns-1',
      'columns-2': 'bh-description-card-grid__columns-2',
      'columns-3': 'bh-description-card-grid__columns-3',
      'columns-4': 'bh-description-card-grid__columns-4',
      'columns-5': 'bh-description-card-grid__columns-5',
      'columns-6': 'bh-description-card-grid__columns-6',
    });

    const { container } = customRender(
      <>
        <DescriptionCardGrid className="custom" />
        <DescriptionCardGrid columns={4} />
        <DescriptionCardGrid columns={9} />
      </>,
    );
    const [byDefault, four, nine] = Array.from(
      container.children,
    ) as HTMLElement[];

    expect(byDefault.getAttribute('class')).toBe(
      'bh-description-card-grid bh-description-card-grid__columns-2 custom',
    );
    expect(byDefault).not.toHaveAttribute('style');
    expect(four).toHaveClass('bh-description-card-grid__columns-4');
    expect(nine.getAttribute('class')).toBe('bh-description-card-grid');
    expect(
      nine.style.getPropertyValue('--bothub-description-card-grid-columns'),
    ).toBe('9');
  });

  test('a styled() wrapper adds its class', () => {
    const Wrapped = styled(DescriptionCardGrid)`
      gap: 8px;
    `;
    const { container } = customRender(<Wrapped columns={3} />);

    expect(container.firstElementChild).toHaveClass(
      'bh-description-card-grid__columns-3',
    );
    expect(container.firstElementChild?.classList.length).toBeGreaterThan(2);
  });

  test('renders no styled-components CSS and needs no provider', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(<DescriptionCardGrid columns={3} />),
      );

      expect(html).toContain('bh-description-card-grid__columns-3');
      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });

  test('the columns of each breakpoint are the ranges of adaptive()', async () => {
    // eslint-disable-next-line import/no-relative-packages
    const { compileScss } = await import('../../../../../build/scss');
    const { css } = await compileScss(
      path.join(__dirname, 'styles.module.scss'),
      path.resolve(__dirname, '../../../..'),
    );
    const columns: string[] = [];
    postcss.parse(css).walkDecls('grid-template-columns', (decl) => {
      columns.push(
        `${(decl.parent?.parent as postcss.AtRule).params} ${decl.value.replace(/\s+/g, ' ')}`,
      );
    });

    expect(columns).toEqual([
      '(min-width: 1061px) repeat(var(--bothub-description-card-grid-columns), 1fr)',
      '(min-width: 551px) and (max-width: 1060px) repeat(2, 1fr)',
      '(max-width: 550px) 1fr',
    ]);
  });
});
