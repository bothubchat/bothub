import { readFileSync } from 'fs';
import path from 'path';
import type { PluginCreator } from 'postcss';
import svgToMiniDataURI from 'mini-svg-data-uri';
import {
  getSourceFile,
  type BothubScaleOptions,
} from '../src/styles/scale/postcss.ts';

const mimeTypes: Record<string, string> = {
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
};

const urlPattern = /url\(\s*(['"]?)([^'")]+)\1\s*\)/g;

/** A data URI of an image, the same string @rollup/plugin-image makes. */
export function toDataUri(file: string): string {
  const extension = path.extname(file).toLowerCase();
  const mimeType = mimeTypes[extension];
  if (!mimeType) {
    throw new Error(`Not an image the SCSS build inlines: ${file}`);
  }

  const source = readFileSync(file);
  return extension === '.svg'
    ? svgToMiniDataURI(source.toString('utf8'))
    : `data:${mimeType};base64,${source.toString('base64')}`;
}

export interface InlineAssetsOptions extends BothubScaleOptions {
  /** Called with every file inlined, e.g. to watch it. */
  onFile?: (file: string) => void;
}

/**
 * Inlines the images an SCSS module references (`url('./assets/grid.svg')`,
 * relative to the module file) as data URIs, so they come with the
 * component's CSS file: cached with it, not part of the JS. Same strings as
 * the images imported into styled-components templates before.
 *
 * Runs after the scale: it would otherwise rewrite px inside an inlined SVG.
 */
export const inlineAssets: PluginCreator<InlineAssetsOptions> = (
  options = {},
) => ({
  postcssPlugin: 'bothub-inline-assets',
  OnceExit(root, { result }) {
    const sourceFile = getSourceFile(root, result);
    if (options.include && !options.include(sourceFile)) {
      return;
    }

    root.walkDecls((declaration) => {
      if (!declaration.value.includes('url(')) {
        return;
      }

      const from = (declaration.source?.input.file ?? sourceFile).split('?')[0];
      declaration.value = declaration.value.replace(
        urlPattern,
        (match, _quote: string, url: string) => {
          // Only explicit relative paths: data URIs, URLs, absolute paths
          // and bundler placeholders stay as they are.
          if (!/^\.\.?\//.test(url)) {
            return match;
          }

          const file = path.resolve(path.dirname(from), url);
          options.onFile?.(file);
          return `url(${JSON.stringify(toDataUri(file))})`;
        },
      );
    });
  },
});
inlineAssets.postcss = true;
