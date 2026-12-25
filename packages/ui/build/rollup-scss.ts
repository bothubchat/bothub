import path from 'path';
import type { Plugin } from 'rollup';
import { compileScss } from './scss';

// The import of the compiled CSS until the chunks are rendered: external, so
// rollup keeps it, and bare, so it doesn't rewrite it.
const cssImportPrefix = 'bothub-css:';
const cssImportPattern = new RegExp(`(["'])${cssImportPrefix}([^"']+)\\1`, 'g');
const cssFileName = 'styles.css';
const moduleImportPattern = /^import '@\/ui\/([^']+\.module\.scss)';$/gm;

/**
 * SCSS of the package: one `styles.css` in dist with the CSS of every module,
 * in the order of `src/styles/css-modules.ts` (a module that overrides the
 * rules of another comes after it, css-order.ts). That file becomes the
 * import of `styles.css`, and the package's `index.js` imports it first, so
 * an app gets all the CSS with the package, in one order. Every `*.scss`
 * module becomes a module that exports its class names only.
 *
 * One file, not a CSS file per module: bundlers don't keep the order of CSS
 * imported by different modules once they split the code into chunks, and a
 * CSS file of a lazily loaded chunk would come after the styles of
 * styled-components. Not named `*.module.css`: webpack (Next.js) and Vite
 * would treat it as a CSS module and rename its classes again.
 */
export function scss(srcPath: string): Plugin {
  const indexFile = path.join(srcPath, 'styles/css-modules.ts');
  const cssByModule = new Map<string, string>();
  let order: string[] = [];

  return {
    name: 'bothub-scss',
    resolveId(source) {
      return source.startsWith(cssImportPrefix)
        ? { id: source, external: true }
        : null;
    },
    buildStart() {
      cssByModule.clear();
      order = [];
    },
    async transform(code, id) {
      if (id === indexFile) {
        order = [...code.matchAll(moduleImportPattern)].map(([, module]) =>
          path.join(srcPath, module),
        );
        return {
          code: `import ${JSON.stringify(cssImportPrefix + cssFileName)};\n`,
          map: { mappings: '' },
          moduleSideEffects: true,
        };
      }
      if (!id.endsWith('.scss')) {
        return null;
      }

      const { css, classes, loadedFiles } = await compileScss(id, srcPath);
      loadedFiles.forEach((file) => this.addWatchFile(file));
      cssByModule.set(id, css);

      return {
        code: `export default ${JSON.stringify(classes)};\n`,
        map: { mappings: '' },
        moduleSideEffects: false,
      };
    },
    generateBundle() {
      if (!order.length) {
        this.error(`${indexFile} isn't imported: no CSS of the modules`);
      }
      const unordered = [...cssByModule.keys()].filter(
        (module) => !order.includes(module),
      );
      if (unordered.length) {
        this.error(
          `Not in ${indexFile} (yarn css:generate): ${unordered.join(', ')}`,
        );
      }
      this.emitFile({
        type: 'asset',
        fileName: cssFileName,
        source: order
          .filter((module) => cssByModule.has(module))
          .map(
            (module) =>
              `/* ${path.relative(srcPath, module).split(path.sep).join('/')} */\n${cssByModule.get(module)}`,
          )
          .join('\n'),
      });
    },
    renderChunk(code, chunk) {
      if (!code.includes(cssImportPrefix)) {
        return null;
      }

      const chunkFolder = path.posix.dirname(chunk.fileName);
      return {
        code: code.replace(
          cssImportPattern,
          (_match, quote: string, fileName: string) => {
            const relativePath = path.posix.relative(chunkFolder, fileName);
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
