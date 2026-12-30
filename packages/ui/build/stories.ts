import path from 'path';

/**
 * Whether a file is in a `stories` folder: only Storybook has it. The SCSS
 * modules there are its ordinary CSS modules, loaded after the stylesheet of
 * the package like the CSS of an app; the package has no CSS of them.
 */
export const isInStories = (srcPath: string, file: string): boolean =>
  path.relative(srcPath, file).split(path.sep).includes('stories');
