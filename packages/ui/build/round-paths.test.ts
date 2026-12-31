// @vitest-environment node
import { readFileSync } from 'fs';
import path from 'path';
import { describe, expect, test } from 'vitest';
import {
  getPathPrecision,
  roundPathData,
  roundPaths,
  roundSvgPaths,
} from './round-paths';

const srcPath = path.resolve(__dirname, '../src');

const icon = (viewBox: string, path: string) =>
  `const A = () => (<svg viewBox="${viewBox}">${path}</svg>);`;

describe('round paths', () => {
  test('a smaller viewBox keeps more digits', () => {
    expect(getPathPrecision(10)).toBe(3);
    expect(getPathPrecision(15.9)).toBe(3);
    expect(getPathPrecision(16)).toBe(2);
    expect(getPathPrecision(24)).toBe(2);
    expect(getPathPrecision(160)).toBe(1);
    expect(getPathPrecision(1600)).toBe(0);
    expect(getPathPrecision(0.001)).toBe(4);
    // no viewBox
    expect(getPathPrecision(NaN)).toBe(3);
  });

  test('rounds the data of a path by its viewBox', () => {
    const data = 'M1.23456 2.34567L5.67891 8.91234';

    expect(roundPaths(icon('0 0 24 24', `<path d="${data}" />`), 'a.tsx')).toBe(
      icon('0 0 24 24', '<path d="m1.23 2.35 4.45 6.56" />'),
    );
    expect(roundPaths(icon('0 0 12 24', `<path d="${data}" />`), 'a.tsx')).toBe(
      icon('0 0 12 24', '<path d="m1.235 2.346 4.444 6.566" />'),
    );
  });

  test('a transform with a scale makes the viewBox smaller', () => {
    const path = '<path d="M1.23456 2.34567L5.67891 8.91234" />';

    [
      '<g transform="scale(2)">|</g>',
      '<g transform="translate(1 1) scale(1 -2)">|</g>',
      '<g transform="matrix(2 0 0 1 5 5)">|</g>',
    ].forEach((group) =>
      expect(
        roundPaths(icon('0 0 24 24', group.replace('|', path)), 'a.tsx'),
      ).toContain('d="m1.235 2.346 4.444 6.566"'),
    );
    expect(
      roundPaths(
        icon('0 0 24 24', `<g transform="translate(2.5 2.5)">${path}</g>`),
        'a.tsx',
      ),
    ).toContain('d="m1.23 2.35 4.45 6.56"');
  });

  test('leaves everything else of a module as it is', () => {
    const code = [
      'const other = { d: "M1.23456 2.34567" };',
      'export const A = ({ d }) => (',
      '  <svg viewBox="0 0 24 24" data-d="1.23456">',
      '    <Shape d="M1.23456 2.34567L5.67891 8.91234" />',
      '    <path d={d} />',
      '    <path d="M1 2h3" />',
      '  </svg>',
      ');',
    ].join('\n');

    expect(roundPaths(code, 'a.tsx')).toBe(null);
    expect(roundPaths('export const a = 1;', 'a.tsx')).toBe(null);
  });

  test('keeps what only a stroke draws', () => {
    // A dot of a round cap, and the end of a line back at its start.
    expect(roundPathData('M12.00001 8.00001L12.00001 8.00001', 2)).toBe(
      'M12 8h0',
    );
    expect(
      roundPathData('M1.00001 1.00001H5.00001V5.00001L1.00001 1.00001', 2),
    ).not.toMatch(/z/i);
  });

  test('keeps curves: no arcs instead of them', () => {
    const circle =
      'M21.0001 12.0001C21.0001 16.9706 16.9706 21.0001 12.0001 21.0001C7.02952 21.0001 3.00009 16.9706 3.00009 12.0001';

    expect(roundPathData(circle, 2)).not.toMatch(/a/i);
  });

  test('a path svgo fails on with its smooth quadratic curves', () => {
    // The icon it throws on: `reflectPoint` without a control point.
    const icons = ['spelling', 'loader', 'time'];

    icons.forEach((name) => {
      const file = path.join(srcPath, `icons/${name}/index.tsx`);
      const code = readFileSync(file, 'utf8');
      const rounded = roundPaths(code, file);

      expect(rounded?.length).toBeLessThan(code.length);
    });
  });

  test('the plugin takes the TSX of the package only', () => {
    const { transform } = roundSvgPaths(srcPath);
    const code = icon(
      '0 0 24 24',
      '<path d="M1.23456 2.34567L5.67891 8.91234" />',
    );

    expect(
      transform(code, path.join(srcPath, 'icons/a/index.tsx'))?.code,
    ).toContain('d="m1.23');
    expect(transform(code, path.join(srcPath, 'icons/a/index.ts'))).toBe(null);
    expect(transform(code, '/app/node_modules/icons/index.tsx')).toBe(null);
  });
});
