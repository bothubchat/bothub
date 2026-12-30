import { createHash } from 'crypto';
import { readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import * as sass from 'sass';
import postcss from 'postcss';
import postcssModules from 'postcss-modules';
// With extensions: .storybook/main.ts loads this file in Node's own ES
// module loader.
import { createScopedName } from './class-names.ts';
import { inlineAssets } from './postcss-assets.ts';
import { isInStories } from './stories.ts';
import { bothubScale } from '../src/styles/scale/postcss.ts';

const aliasPrefix = '@/ui/';

/** `@use '@/ui/styles/scss'` → `<src>/styles/scss`, like the TS alias. */
const createAliasImporter = (srcPath: string): sass.FileImporter<'async'> => ({
  findFileUrl(url) {
    return url.startsWith(aliasPrefix)
      ? pathToFileURL(path.join(srcPath, url.slice(aliasPrefix.length)))
      : null;
  },
});

export interface CompiledScss {
  css: string;
  /** Local → global class names of a module (`*.module.scss`), else `{}`. */
  classes: Record<string, string>;
  /** Every file Sass read, the compiled one included, and inlined images. */
  loadedFiles: string[];
}

/**
 * The package pipeline for an SCSS file, the same as Storybook and Vitest
 * run through Vite (`createViteCssOptions`): Sass, then CSS Modules for
 * `*.module.scss`, then the scale, then the images it references inlined.
 */
export async function compileScss(
  file: string,
  srcPath: string,
): Promise<CompiledScss> {
  const result = await sass.compileAsync(file, {
    importers: [createAliasImporter(srcPath)],
    style: 'expanded',
  });

  let classes: Record<string, string> = {};
  const plugins: postcss.AcceptedPlugin[] = [];
  if (file.endsWith('.module.scss')) {
    plugins.push(
      postcssModules({
        generateScopedName: createScopedName(srcPath),
        getJSON: (_file, json) => {
          classes = json;
        },
      }),
    );
  }
  const assetFiles: string[] = [];
  plugins.push(
    bothubScale(),
    inlineAssets({ onFile: (assetFile) => assetFiles.push(assetFile) }),
  );

  const { css } = await postcss(plugins).process(result.css, { from: file });

  return {
    css,
    classes,
    loadedFiles: [
      ...result.loadedUrls
        .filter((url) => url.protocol === 'file:')
        .map((url) => fileURLToPath(url)),
      ...assetFiles,
    ],
  };
}

/**
 * The `css` options of Vite (Storybook, Vitest) that match `compileScss`:
 * the same class names and the scale. Vite compiles Sass itself, resolves
 * `@/ui` through its alias and handles the images of `url()` itself (a file
 * or an inline data URI, the same picture), so they aren't inlined here: by
 * the time PostCSS plugins run, a build has replaced them with placeholders.
 */
export function createViteCssOptions(srcPath: string) {
  const inPackage = (file: string) =>
    !path.relative(srcPath, file.split('?')[0]).startsWith('..');
  // Only the package SCSS: Vite runs PostCSS plugins on every CSS file.
  const include = (file: string) => file.endsWith('.scss') && inPackage(file);
  const packageScopedName = createScopedName(srcPath);
  // Vite applies it to every CSS module, a dependency's too: those get
  // hashed names.
  const generateScopedName = (local: string, file: string) =>
    inPackage(file)
      ? packageScopedName(local, file)
      : `${local}_${createHash('sha256').update(file.split('?')[0]).digest('hex').slice(0, 8)}`;

  return {
    modules: { generateScopedName },
    postcss: { plugins: [bothubScale({ include })] },
  };
}

const stylesSpecifier = 'virtual:bothub-styles.css';
// A path-like id, so that Vite handles it as a CSS file.
const stylesId = '/__bothub-styles.css';
const classesPrefix = '\0bothub-scss-classes:';
const moduleImportPattern = /^import '@\/ui\/([^']+\.module\.scss)';$/gm;

/**
 * A Vite plugin (Storybook) that styles the package as its build does
 * (rollup-scss.ts): a module of the package's SCSS only exports its class
 * names, and `styles/css-modules.ts` becomes one stylesheet with the CSS of
 * every module, in its order. Through Vite's own CSS modules, the CSS of each
 * module went with the chunk of its first user, in an order the chunks
 * decide: an override could come before the rules it overrides. Compiled by
 * `compileScss`, so it is the same CSS as dist's `styles.css`, images
 * included. The modules of the stories are left to Vite (stories.ts).
 */
export function scssBundle(srcPath: string) {
  const indexFile = path.join(srcPath, 'styles/css-modules.ts');
  const toModule = (source: string, importer?: string): string | null => {
    if (!source.endsWith('.module.scss')) {
      return null;
    }
    let file: string | null = null;
    if (source.startsWith('@/ui/')) {
      file = path.join(srcPath, source.slice('@/ui/'.length));
    } else if (path.isAbsolute(source)) {
      file = source;
    } else if (importer) {
      file = path.resolve(path.dirname(importer.split('?')[0]), source);
    }
    return file &&
      !path.relative(srcPath, file).startsWith('..') &&
      !isInStories(srcPath, file)
      ? file
      : null;
  };

  return {
    name: 'bothub-scss-bundle',
    enforce: 'pre' as const,
    resolveId(source: string, importer?: string) {
      if (source === stylesSpecifier) {
        return stylesId;
      }
      const file = toModule(source, importer);
      return file ? `${classesPrefix}${file}.js` : null;
    },
    async load(this: { addWatchFile(file: string): void }, id: string) {
      if (id === stylesId) {
        this.addWatchFile(indexFile);
        const order = [
          ...readFileSync(indexFile, 'utf8').matchAll(moduleImportPattern),
        ].map(([, module]) => path.join(srcPath, module));
        const compiled = await Promise.all(
          order.map((file) => compileScss(file, srcPath)),
        );
        compiled.forEach(({ loadedFiles }, index) =>
          [order[index], ...loadedFiles].forEach((file) =>
            this.addWatchFile(file),
          ),
        );
        return compiled.map(({ css }) => css).join('\n');
      }
      if (id.startsWith(classesPrefix)) {
        const file = id.slice(classesPrefix.length, -'.js'.length);
        const { classes, loadedFiles } = await compileScss(file, srcPath);
        [file, ...loadedFiles].forEach((loaded) => this.addWatchFile(loaded));
        return `export default ${JSON.stringify(classes)};\n`;
      }
      return null;
    },
    transform(_code: string, id: string) {
      // With side effects: the package's `sideEffects` names only the built
      // file, so Vite would drop the preview's bare import of this one.
      return id.split('?')[0] === indexFile
        ? {
            code: `import ${JSON.stringify(stylesSpecifier)};\n`,
            map: null,
            moduleSideEffects: true,
          }
        : null;
    },
  };
}
