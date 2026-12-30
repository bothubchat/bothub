import type { PluginCreator, Result, Root } from 'postcss';
// Relative and with the extension: .storybook/main.ts loads this file in
// Node's own ES module loader, without the `@/ui` alias.
import { scaleValue } from './static.ts';

/**
 * Scales the static CSS like BothubStyleSheetManager's stylis plugins scale
 * the styled components: `Npx` → `calc(… * Npx)`, see `scaleValue`. Lengths
 * are written in SCSS as they are, the build adds the scale.
 *
 * One pass over the finished CSS: a `Declaration` visitor would visit the
 * rewritten declarations again and scale them once more.
 */
export interface BothubScaleOptions {
  /**
   * The files to process, by path. Vite runs its PostCSS plugins on every
   * CSS file (Storybook's own, normalize, KaTeX): only the package SCSS is
   * the static CSS of the components.
   */
  include?: (file: string) => boolean;
  /**
   * The variant of BothubStyleSheetManager around every page of the app. The
   * values then have no switch that turns the scale off without the manager:
   * `calc(var(--bothub-scale, 1) * 14px)`, half the CSS.
   */
  variant?: 'main' | 'dashboard';
}

/** The file a PostCSS root comes from, without a query. */
export const getSourceFile = (root: Root, result: Result): string =>
  (root.source?.input.file ?? result.opts.from ?? '').split('?')[0];

export const bothubScale: PluginCreator<BothubScaleOptions> = (
  options = {},
) => ({
  postcssPlugin: 'bothub-scale',
  OnceExit(root, { result }) {
    if (options.include && !options.include(getSourceFile(root, result))) {
      return;
    }

    root.walkDecls((declaration) => {
      declaration.value = scaleValue(
        declaration.prop,
        declaration.value,
        options.variant,
      );
    });
  },
});
bothubScale.postcss = true;
