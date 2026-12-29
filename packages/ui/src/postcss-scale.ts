import type { PluginCreator } from 'postcss';
import { bothubScale, type BothubScaleOptions } from './styles/scale/postcss';

const isAppScss = (file: string) =>
  /\.s[ac]ss$/.test(file) && !/[\\/]node_modules[\\/]/.test(file);

/**
 * The PostCSS plugin of an app that writes SCSS next to the package, the
 * entry `@bothub-chat/ui/postcss-scale`: `Npx` and `Nvh` follow the scale of
 * BothubStyleSheetManager, like in the styled components of the app.
 *
 * By default only the SCSS outside `node_modules`: the package's
 * `styles.css` is scaled already, and plain CSS (resets, fonts) never was.
 * A default and not an option to pass, because Next.js takes only
 * serializable options with Turbopack.
 */
const postcssScale: PluginCreator<BothubScaleOptions> = ({
  include = isAppScss,
} = {}) => bothubScale({ include });
postcssScale.postcss = true;

export default postcssScale;
