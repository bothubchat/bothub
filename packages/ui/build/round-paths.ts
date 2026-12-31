import path from 'path';
import { optimize, type Config } from 'svgo';
import ts from 'typescript';

/** The digits after the point a path keeps when its viewBox isn't known. */
const defaultPrecision = 3;

/**
 * The digits after the point the path data of a drawing needs. A unit of a
 * drawing `size` units wide is `128 / size` pixels of a 64 px icon on a 2x
 * screen, so with 2 digits in a 16-unit viewBox a coordinate moves by less
 * than a twentieth of a pixel. A smaller viewBox needs a digit more, one of 160
 * units a digit less.
 */
export const getPathPrecision = (size: number): number =>
  Number.isFinite(size) && size > 0
    ? Math.min(4, Math.max(0, 3 - Math.floor(Math.log10(size / 1.6))))
    : defaultPrecision;

type ConvertPathDataParams = Extract<
  NonNullable<Config['plugins']>[number],
  { name: 'convertPathData' }
>['params'];

function convertPathData(data: string, params: ConvertPathDataParams): string {
  // As if the path had a stroke with caps: its attributes may come from a
  // prop or a parent, and svgo then keeps the parts only a stroke draws
  // (dots, the join of a closing line).
  const source = `<svg xmlns="http://www.w3.org/2000/svg"><path stroke="red" stroke-linecap="square" d="${data}"/></svg>`;
  const result = optimize(source, {
    plugins: [
      {
        name: 'convertPathData',
        params: {
          ...params,
          // No arcs instead of curves: they are up to two and a half
          // roundings off, a visible shift with this few digits. Its types
          // have no `false`; with a threshold below 0 nothing passes.
          makeArcs: { threshold: -1, tolerance: 0 },
          // No quadratic curves: svgo loses the control point of a smooth one
          // after a part it drops, then throws or draws another curve.
          convertToQ: false,
        },
      },
    ],
  }).data;

  return /\sd="([^"]*)"/.exec(result)?.[1] ?? data;
}

/**
 * Shortens the data of one path with svgo: `precision` digits after the
 * point, relative commands, shorthands, no needless spaces.
 */
export function roundPathData(data: string, precision: number): string {
  // The absolute coordinates are rounded first: each is then at most half of
  // the last digit off. svgo rounds the relative ones, and their errors add
  // up to several times that.
  const absolute = convertPathData(data, {
    floatPrecision: 6,
    forceAbsolutePath: true,
    straightCurves: false,
    lineShorthands: false,
    convertToZ: false,
    curveSmoothShorthands: false,
    smartArcRounding: false,
    removeUseless: false,
    collapseRepeated: false,
  }).replace(
    // `.5.25` is two numbers: they get their spaces back.
    /-?\d*\.\d+/g,
    (number) => ` ${Number(Number(number).toFixed(precision))} `,
  );
  const rounded = convertPathData(absolute, {
    floatPrecision: precision,
    // Only relative commands: longer, but shorter compressed.
    utilizeAbsolute: false,
  });

  return rounded.length < data.length ? rounded : data;
}

const getStringAttribute = (
  element: ts.JsxOpeningLikeElement,
  name: string,
): ts.StringLiteral | undefined => {
  const attribute = element.attributes.properties.find(
    (property): property is ts.JsxAttribute =>
      ts.isJsxAttribute(property) &&
      ts.isIdentifier(property.name) &&
      property.name.text === name,
  );

  return attribute?.initializer && ts.isStringLiteral(attribute.initializer)
    ? attribute.initializer
    : undefined;
};

const numberPattern = /-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi;

/** The shorter side of a viewBox. */
const getViewBoxSize = (viewBox: string): number => {
  const [, , width, height] = (viewBox.match(numberPattern) ?? []).map(Number);

  return Math.min(width, height);
};

/** How much a `transform` enlarges what is in it. */
const getTransformScale = (transform: string): number =>
  [...transform.matchAll(/(scale|matrix)\(([^)]*)\)/g)].reduce(
    (scale, [, name, args]) => {
      const values = (args.match(numberPattern) ?? []).map(Number);
      const [a, b = 0, c = 0, d = a] = values;

      return (
        scale *
        (name === 'matrix'
          ? Math.max(Math.hypot(a, b), Math.hypot(c, d))
          : Math.max(Math.abs(a), Math.abs(b || a)))
      );
    },
    1,
  );

/**
 * Rounds the `d` of every `<path>` of a TSX module to the digits its viewBox
 * needs. The transforms around a path count: `scale(4)` makes its viewBox
 * four times smaller. Returns null when there is nothing to round.
 */
export function roundPaths(code: string, fileName: string): string | null {
  if (!/<path\b/.test(code)) {
    return null;
  }

  const sourceFile = ts.createSourceFile(
    fileName,
    code,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const replacements: { start: number; end: number; data: string }[] = [];

  const visit = (node: ts.Node, parentSize: number) => {
    let size = parentSize;
    let element: ts.JsxOpeningLikeElement | undefined;
    if (ts.isJsxElement(node)) {
      element = node.openingElement;
    } else if (ts.isJsxSelfClosingElement(node)) {
      element = node;
    }

    if (element) {
      const viewBox = getStringAttribute(element, 'viewBox');
      if (viewBox) {
        size = getViewBoxSize(viewBox.text);
      }
      const transform = getStringAttribute(element, 'transform');
      if (transform) {
        size /= getTransformScale(transform.text);
      }

      const data = getStringAttribute(element, 'd');
      if (data && element.tagName.getText(sourceFile) === 'path') {
        const rounded = roundPathData(data.text, getPathPrecision(size));
        if (rounded !== data.text) {
          replacements.push({
            start: data.getStart(sourceFile),
            end: data.getEnd(),
            data: rounded,
          });
        }
      }
    }

    ts.forEachChild(node, (child) => visit(child, size));
  };
  visit(sourceFile, NaN);

  if (!replacements.length) {
    return null;
  }

  return replacements.reduceRight(
    (result, { start, end, data }) =>
      `${result.slice(0, start)}"${data}"${result.slice(end)}`,
    code,
  );
}

/**
 * A Rollup and Vite plugin that rounds the path data in the package's TSX:
 * icons and logos are exported from the design with four or five digits after
 * the point, most of their size. The sources stay as exported.
 */
export function roundSvgPaths(srcPath: string) {
  return {
    name: 'bothub-round-svg-paths',
    enforce: 'pre' as const,
    transform(code: string, id: string) {
      const file = id.split('?')[0];
      if (
        !file.endsWith('.tsx') ||
        path.relative(srcPath, file).startsWith('..')
      ) {
        return null;
      }
      const rounded = roundPaths(code, file);

      return rounded === null ? null : { code: rounded, map: null };
    },
  };
}
