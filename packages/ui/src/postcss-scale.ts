import type { PluginCreator } from 'postcss';
import { bothubScale, type BothubScaleOptions } from './styles/scale/postcss';

// Turbopack runs PostCSS on compiled SCSS under a name with a suffix:
// `styles.module.scss.module.css`, `global.scss.css`.
const isAppScss = (file: string) =>
  /\.s[ac]ss(\.module)?(\.css)?$/.test(file) &&
  !/[\\/]node_modules[\\/]/.test(file);

/**
 * The PostCSS plugin of an app that writes SCSS next to the package, the
 * entry `@bothub-chat/ui/postcss-scale`: `Npx` and `Nvh` follow the scale of
 * BothubStyleSheetManager, like in the styled components of the app.
 *
 * By default only the SCSS outside `node_modules`: the package's
 * `styles.css` is scaled already, and plain CSS (resets, fonts) never was.
 * A default and not an option to pass, because Next.js takes a plugin by its
 * name, with options that can be written as JSON.
 */
const postcssScale: PluginCreator<BothubScaleOptions> = ({
  include = isAppScss,
  variant,
} = {}) => bothubScale({ include, variant });
postcssScale.postcss = true;

export default postcssScale;
