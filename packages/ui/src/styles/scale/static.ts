// No imports: the build loads this file too (packages/ui/build, through
// .storybook/main.ts in Node's own ES module loader, without the `@/ui`
// alias or extensionless paths).

/** The smallest font size and line height the main scale gives, px. */
export const MIN_FONT_SIZE = 12;
export const MIN_LINE_HEIGHT = 16;

/**
 * Custom properties the `main` scale sets on :root (BothubScaleGlobalStyle).
 * Unset, there is no minimum.
 */
export const scaleProperties = {
  /** The `main` variant doesn't scale fonts below these sizes. */
  fontSizeMin: '--bothub-ui-font-size-min',
  lineHeightMin: '--bothub-ui-line-height-min',
} as const;

const scaleFactor = 'var(--bothub-scale, 1)';
const vhUnit = 'var(--bothub-vh, 1vh)';

const unscaledProperties = new Set(['background', 'background-image']);

/**
 * A declaration value that follows the scale: every `Npx` but ±1px is
 * multiplied by `--bothub-scale` (read on the element itself), font sizes and
 * line heights don't go below the minimums of the `main` variant, and `Nvh`
 * follows `--bothub-vh`. Without BothubScaleGlobalStyle the values stay as
 * written.
 *
 * `property` is the CSS property as written in CSS (`font-size`, `--x`).
 *
 * With `variant` the minimums are known, not read from the page: for an app
 * whose every page has the scale of this variant. The package doesn't know
 * its pages.
 */
export function scaleValue(
  property: string,
  value: string,
  variant?: 'main' | 'dashboard',
): string {
  if (unscaledProperties.has(property)) {
    return value;
  }

  const withMinimum = (scaled: string, name: string, minimum: number) => {
    if (!variant) {
      return `max(${scaled}, var(${name}, 0px))`;
    }
    return variant === 'main' ? `max(${scaled}, ${minimum}px)` : scaled;
  };

  return value
    .replace(/([-0-9.]+)px/g, (_match, number: string) => {
      const px = +number;
      if (Math.abs(px) <= 1) {
        return `${px}px`;
      }

      const scaled = `calc(${scaleFactor} * ${px}px)`;
      if (property === 'font-size') {
        return withMinimum(scaled, scaleProperties.fontSizeMin, MIN_FONT_SIZE);
      }
      if (property === 'line-height') {
        return withMinimum(
          scaled,
          scaleProperties.lineHeightMin,
          MIN_LINE_HEIGHT,
        );
      }
      return scaled;
    })
    .replace(
      /([-0-9.]+)vh/g,
      (_match, number: string) => `calc(${vhUnit} * ${+number})`,
    );
}

/** What BothubScaleGlobalStyle sets on :root for `scaleValue`. */
export function getScaleDeclarations(
  variant: 'main' | 'dashboard',
): Record<string, string> {
  return variant === 'main'
    ? {
        [scaleProperties.fontSizeMin]: `${MIN_FONT_SIZE}px`,
        [scaleProperties.lineHeightMin]: `${MIN_LINE_HEIGHT}px`,
      }
    : {};
}
