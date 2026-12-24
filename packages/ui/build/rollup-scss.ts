import path from 'path';
import type { Plugin } from 'rollup';
import { compileScss } from './scss';

// Imports of the compiled CSS until the chunks are rendered: external, so
// rollup keeps them, and bare, so it doesn't rewrite them.
const cssImportPrefix = 'bothub-css:';
const cssImportPattern = new RegExp(`(["'])${cssImportPrefix}([^"']+)\\1`, 'g');

/**
 * SCSS of the package: every `*.scss` becomes a CSS file next to its module
 * in dist (`components/badge/styles.css`) and a module that imports it and
 * exports the class names. An app's bundler then gets the CSS of the
 * components it imports, in import order, as it gets `katex.min.css`.
 *
 * The CSS file is not named `*.module.css`: webpack (Next.js) and Vite treat
 * such a file as a CSS module and rename its classes again, so they no
 * longer match the names the components render.
 */
export function scss(srcPath: string): Plugin {
  const cssSources = new Map<string, string>();

  return {
    name: 'bothub-scss',
    resolveId(source) {
      return source.startsWith(cssImportPrefix)
        ? { id: source, external: true }
        : null;
    },
    buildStart() {
      cssSources.clear();
    },
    async transform(_code, id) {
      if (!id.endsWith('.scss')) {
        return null;
      }

      const { css, classes, loadedFiles } = await compileScss(id, srcPath);
      loadedFiles.forEach((file) => this.addWatchFile(file));

      const cssFileName = path
        .relative(srcPath, id)
        .split(path.sep)
        .join(path.posix.sep)
        .replace(/(\.module)?\.scss$/, '.css');
      const otherSource = cssSources.get(cssFileName);
      if (otherSource && otherSource !== id) {
        this.error(`${id} and ${otherSource} both compile to ${cssFileName}`);
      }
      cssSources.set(cssFileName, id);
      this.emitFile({ type: 'asset', fileName: cssFileName, source: css });

      return {
        code: [
          `import ${JSON.stringify(cssImportPrefix + cssFileName)};`,
          `export default ${JSON.stringify(classes)};`,
        ].join('\n'),
        map: { mappings: '' },
        moduleSideEffects: true,
      };
    },
    renderChunk(code, chunk) {
      if (!code.includes(cssImportPrefix)) {
        return null;
      }

      const chunkFolder = path.posix.dirname(chunk.fileName);
      return {
        code: code.replace(
          cssImportPattern,
          (_match, quote: string, cssFileName: string) => {
            const relativePath = path.posix.relative(chunkFolder, cssFileName);
            const specifier = relativePath.startsWith('.')
              ? relativePath
              : `./${relativePath}`;
            return `${quote}${specifier}${quote}`;
          },
        ),
        map: null,
      };
    },
  };
}
