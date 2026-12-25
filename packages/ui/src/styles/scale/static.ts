// No imports: the build loads this file too (packages/ui/build, through
// .storybook/main.ts in Node's own ES module loader, without the `@/ui`
// alias or extensionless paths).

/** The smallest font size and line height the main plugin scales down to, px. */
export const MIN_FONT_SIZE = 12;
export const MIN_LINE_HEIGHT = 16;

/**
 * Custom properties BothubStyleSheetManager sets on :root, so that static
 * CSS (SCSS modules) scales like the styles its stylis plugin rewrites.
 * Without the manager they are unset and the values stay as written.
 */
export const scaleProperties = {
  /** `1` inside BothubStyleSheetManager (any variant). */
  enabled: '--bothub-ui-scale-on',
  /** The `main` variant doesn't scale fonts below these sizes. */
  fontSizeMin: '--bothub-ui-font-size-min',
  lineHeightMin: '--bothub-ui-line-height-min',
} as const;

// `var(--bothub-scale, 1)` with the manager, 1 without it. Resolved on the
// element itself, like `var(--bothub-scale, 1)` in the stylis plugins.
const scaleFactor = `(1 + var(${scaleProperties.enabled}, 0) * (var(--bothub-scale, 1) - 1))`;

// `var(--bothub-vh, 1vh)` with the manager, `1vh` without it. Written with
// the switch above: a variable of its own would have to be set to
// `var(--bothub-vh)`, which the manager's stylis plugin rewrites (it replaces
// every `-vh`, the variable names included).
const vhUnit = `(1vh + var(${scaleProperties.enabled}, 0) * (var(--bothub-vh, 1vh) - 1vh))`;

const unscaledProperties = new Set(['background', 'background-image']);

/**
 * A declaration value as the stylis plugins of BothubStyleSheetManager would
 * render it: every `Npx` but ±1px is multiplied by the scale, font sizes and
 * line heights of the `main` variant don't go below its minimums, and `Nvh`
 * follows `--bothub-vh`. The same regular expressions, in the same order.
 *
 * `property` is the CSS property as written in CSS (`font-size`, `--x`).
 */
export function scaleValue(property: string, value: string): string {
  if (unscaledProperties.has(property)) {
    return value;
  }

  return value
    .replace(/([-0-9.]+)px/g, (_match, number: string) => {
      const px = +number;
      if (Math.abs(px) <= 1) {
        return `${px}px`;
      }

      const scaled = `calc(${scaleFactor} * ${px}px)`;
      if (property === 'font-size') {
        return `max(${scaled}, var(${scaleProperties.fontSizeMin}, 0px))`;
      }
      if (property === 'line-height') {
        return `max(${scaled}, var(${scaleProperties.lineHeightMin}, 0px))`;
      }
      return scaled;
    })
    .replace(
      /([-0-9.]+)vh/g,
      (_match, number: string) => `calc(${vhUnit} * ${+number})`,
    );
}

/**
 * What BothubStyleSheetManager sets on :root for the static styles. Lengths
 * are written as `N * 1px`: the manager's own stylis plugin, which also
 * processes this rule, leaves ±1px alone.
 */
export function getScaleDeclarations(
  variant: 'main' | 'dashboard',
): Record<string, string> {
  return {
    [scaleProperties.enabled]: '1',
    ...(variant === 'main' && {
      [scaleProperties.fontSizeMin]: `calc(${MIN_FONT_SIZE} * 1px)`,
      [scaleProperties.lineHeightMin]: `calc(${MIN_LINE_HEIGHT} * 1px)`,
    }),
  };
}
