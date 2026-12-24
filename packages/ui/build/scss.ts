import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import * as sass from 'sass';
import postcss from 'postcss';
import postcssModules from 'postcss-modules';
// With extensions: .storybook/main.ts loads this file in Node's own ES
// module loader.
import { createScopedName } from './class-names.ts';
import { inlineAssets } from './postcss-assets.ts';
import { bothubScale } from './postcss-scale.ts';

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
  // Only the package SCSS: Vite runs PostCSS plugins on every CSS file.
  const include = (file: string) =>
    file.endsWith('.scss') && !path.relative(srcPath, file).startsWith('..');

  return {
    modules: { generateScopedName: createScopedName(srcPath) },
    postcss: { plugins: [bothubScale({ include })] },
  };
}
