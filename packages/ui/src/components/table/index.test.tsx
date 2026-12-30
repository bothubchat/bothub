import path from 'path';
import postcss from 'postcss';
import { describe, test, expect, afterEach, beforeAll, vi } from 'vitest';
import { cleanup, screen } from '@testing-library/react';
import { customRender } from '@/ui/tests';
import {
  Table,
  TableBody,
  TableCell,
  TableCellSkeleton,
  TableHead,
  TableRow,
} from './index';
import { getTableScrollShadows, tableScrollShadows } from './scroll-shadows';
import classes from './styles.module.scss';
import cellClasses from './cell/styles.module.scss';

const srcPath = path.resolve(__dirname, '../..');

/** The selectors of the compiled module of `folder`. */
const readSelectors = async (folder: string): Promise<string[]> => {
  // eslint-disable-next-line import/no-relative-packages
  const { compileScss } = await import('../../../build/scss');
  const { css: cssText } = await compileScss(
    path.join(__dirname, folder, 'styles.module.scss'),
    srcPath,
  );
  const selectors: string[] = [];
  postcss.parse(cssText).walkRules((rule) => {
    selectors.push(rule.selector.replace(/\s+/g, ' '));
  });
  return selectors;
};

const rows = (
  <>
    <TableHead>
      <TableRow>
        <TableCell size="sm">Head</TableCell>
        <TableCell>
          <b>Node</b>
        </TableCell>
      </TableRow>
    </TableHead>
    <TableBody>
      <TableRow>
        <TableCell>Body</TableCell>
        <TableCell>
          <TableCellSkeleton />
        </TableCell>
      </TableRow>
    </TableBody>
  </>
);

describe('Table', () => {
  beforeAll(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}

        disconnect() {}
      },
    );
  });

  afterEach(() => {
    cleanup();
  });

  test('renders the classes of the SCSS modules', () => {
    expect(classes).toEqual({
      root: 'bh-table',
      content: 'bh-table__content',
      row: 'bh-table__row',
      'full-width': 'bh-table__full-width',
      head: 'bh-table__head',
      body: 'bh-table__body',
    });
    expect(cellClasses).toEqual({
      root: 'bh-table-cell',
      sm: 'bh-table-cell__sm',
      md: 'bh-table-cell__md',
      text: 'bh-table-cell__text',
    });

    const { container } = customRender(<Table>{rows}</Table>);
    const root = container.firstElementChild as HTMLElement;
    const table = root.querySelector('table') as HTMLTableElement;

    expect(root.getAttribute('class')).toBe('bh-table');
    expect(table.getAttribute('class')).toBe('bh-table__content');
    expect(table.parentElement).toHaveClass('bh-scrollbar__secondary');
    expect(table.tHead).toHaveClass('bh-table__head');
    expect(table.tBodies[0]).toHaveClass('bh-table__body');
    expect(table.rows[0]).toHaveClass('bh-table__row');
    expect(table.rows[0].cells[0].getAttribute('class')).toBe(
      'bh-table-cell bh-table-cell__sm',
    );
    expect(table.rows[0].cells[1].getAttribute('class')).toBe(
      'bh-table-cell bh-table-cell__md',
    );
  });

  test('a string or a skeleton child of a cell is its text', () => {
    customRender(<Table>{rows}</Table>);

    expect(screen.getByText('Head')).toHaveClass(
      'bh-typography__body-s-medium',
      'bh-table-cell__text',
    );
    expect(screen.getByText('Node').parentElement?.tagName).toBe('TD');
    const skeleton = document.querySelector('.bh-skeleton') as HTMLElement;
    expect(skeleton.parentElement).toHaveClass('bh-table-cell__text');
    expect(skeleton.style.getPropertyValue('--bothub-skeleton-width')).toBe(
      '90px',
    );
  });

  test('fullWidth is a class of the table, an empty table renders nothing', () => {
    const { container } = customRender(<Table fullWidth>{rows}</Table>);

    expect(container.querySelector('table')?.getAttribute('class')).toBe(
      'bh-table__content bh-table__full-width',
    );
    cleanup();

    // Only the portal element of the test provider.
    expect(customRender(<Table />).container.children).toHaveLength(1);
    expect(document.querySelector('.bh-table')).toBeNull();
  });

  test('passes className, style and DOM props to the root and the cells', () => {
    const { container } = customRender(
      <Table
        className="custom"
        id="table"
        style={{ maxWidth: 100 }}
      >
        <TableBody>
          <TableRow>
            <TableCell
              className="cell"
              colSpan={2}
              style={{ padding: 4 }}
            >
              text
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    const root = container.firstElementChild as HTMLElement;
    const cell = root.querySelector('td') as HTMLTableCellElement;

    expect(root.getAttribute('class')).toBe('bh-table custom');
    expect(root).toHaveAttribute('id', 'table');
    expect(root.style.maxWidth).toBe('100px');
    expect(cell.getAttribute('class')).toBe(
      'bh-table-cell bh-table-cell__md cell',
    );
    expect(cell).toHaveAttribute('colspan', '2');
    expect(cell.style.padding).toBe('4px');
  });

  test('the parts take `as`, className and DOM props', () => {
    const { container } = customRender(
      <Table>
        <TableBody data-test="body">
          <TableRow
            className="selected"
            data-test="row"
          >
            <TableCell>cell</TableCell>
          </TableRow>
        </TableBody>
        <TableHead as="tfoot" />
      </Table>,
    );
    const row = container.querySelector('tr')!;

    expect(row.className).toBe('bh-table__row selected');
    expect(row).toHaveAttribute('data-test', 'row');
    expect(row.parentElement!.className).toBe('bh-table__body');
    expect(row.parentElement).toHaveAttribute('data-test', 'body');
    expect(container.querySelector('tfoot')!.className).toBe('bh-table__head');
  });

  test('the shadows are in the color of the cells unless set', () => {
    expect(tableScrollShadows.color).toBe('var(--bothub-colors-base-black)');
    expect(getTableScrollShadows(undefined)).toBe(tableScrollShadows);
    expect(getTableScrollShadows({ color: 'red', size: 30 })).toEqual({
      ...tableScrollShadows,
      color: 'red',
      size: 30,
    });
  });

  test('the table selects the cells by the classes of the cell module', async () => {
    const selectors = await readSelectors('.');
    const cellSelectors = await readSelectors('cell');
    const cellClassNames = new Set(
      cellSelectors.flatMap((selector) => selector.match(/\.[\w-]+/g) ?? []),
    );

    expect(selectors).toEqual([
      '.bh-table',
      '.bh-table__content',
      '.bh-table__content .bh-table__row:not(:first-child) > .bh-table-cell',
      '.bh-table__content .bh-table__row .bh-table-cell:not(:first-child)',
      '.bh-table__full-width',
      '.bh-table__head .bh-table-cell',
      '.bh-table__head .bh-table-cell .bh-table-cell__text',
      '.bh-table__head .bh-table__row:last-child > .bh-table-cell',
      '.bh-table__head .bh-table__row:first-child .bh-table-cell:first-child',
      '.bh-table__head .bh-table__row:first-child .bh-table-cell:last-child',
      '.bh-table__body .bh-table__row:last-child .bh-table-cell:first-child',
      '.bh-table__body .bh-table__row:last-child .bh-table-cell:last-child',
    ]);
    selectors
      .flatMap((selector) => selector.match(/\.bh-table-cell[\w-]*/g) ?? [])
      .forEach((className) => {
        expect(cellClassNames).toContain(className);
      });
  });
});
