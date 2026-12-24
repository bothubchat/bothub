import type { PluginCreator } from 'postcss';
// Relative and with the extension: .storybook/main.ts loads this file in
// Node's own ES module loader, without the `@/ui` alias.
import { scaleValue } from '../src/styles/scale/static.ts';

/**
 * Scales the static CSS like BothubStyleSheetManager's stylis plugins scale
 * the styled components: `Npx` → `calc(… * Npx)`, see `scaleValue`. Lengths
 * are written in SCSS as they are, the build adds the scale.
 *
 * One pass over the finished CSS: a `Declaration` visitor would visit the
 * rewritten declarations again and scale them once more.
 */
export const bothubScale: PluginCreator<void> = () => ({
  postcssPlugin: 'bothub-scale',
  OnceExit(root) {
    root.walkDecls((declaration) => {
      declaration.value = scaleValue(declaration.prop, declaration.value);
    });
  },
});
bothubScale.postcss = true;
