// The lazy chunk of highlight.js. Its theme comes with it, after the CSS of
// the package: `.highlighted` of the module wins over its background by the
// specificity.
import 'highlight.js/styles/base16/atlas.min.css';

export { Highlight as MessageMultilineCodeContentHighlighted } from './highlight';
