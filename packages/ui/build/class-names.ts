import path from 'path';
// With an extension, as in scss.ts.
import { isInStories } from './stories.ts';

/**
 * Class names of the SCSS modules: readable and the same in every build, so
 * apps and e2e tests can select them.
 *
 * `components/badge/styles.module.scss`: `.root` → `bh-badge`,
 * `.text` → `bh-badge__text`. A module with another name adds it to the
 * block: `components/badge/progress.module.scss` → `bh-badge-progress`.
 * Keyframes get the same names (`@keyframes pulse` → `bh-skeleton__pulse`).
 *
 * The modules of the stories (stories.ts) have a prefix of their own:
 * `components/menu/stories/styles.module.scss` → `story-menu`.
 */
export function createScopedName(srcPath: string) {
  return (local: string, file: string): string => {
    const filePath = file.split('?')[0];
    const segments = path.relative(srcPath, filePath).split(path.sep);
    if (segments[0] === '..' || path.isAbsolute(segments[0])) {
      throw new Error(`An SCSS module outside ${srcPath}: ${filePath}`);
    }

    const fileName = segments.pop() as string;
    const folders = segments[0] === 'components' ? segments.slice(1) : segments;
    const moduleName = fileName.replace(/\.module\.scss$/, '');
    const block = [
      ...(isInStories(srcPath, filePath)
        ? ['story', ...folders.filter((folder) => folder !== 'stories')]
        : ['bh', ...folders]),
      ...(moduleName === 'styles' ? [] : [moduleName]),
    ].join('-');

    return local === 'root' ? block : `${block}__${local}`;
  };
}
