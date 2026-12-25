import { readdirSync, readFileSync } from 'fs';
import path from 'path';

/*
 * The order of the package's CSS. A module may override the rules of
 * another component's module at the same specificity (Badge over the color
 * of Typography): then its CSS has to come later. Bundlers don't keep the
 * order of CSS imported by different modules once they split the code into
 * chunks (Rollup hoists the import of a shared chunk above a chunk's own
 * modules), so the package ships all its CSS as one file in this order.
 *
 * - A bare import of a module (`import
 *   '@/ui/components/typography/styles.module.scss'`) puts that module
 *   before the modules of the importing file's folder. It must hold.
 * - An import of another component (`@/ui/components/scrollbar`,
 *   `../scrollbar`, `@/ui/icons/…`) puts that component's modules before
 *   them too: a
 *   component overrides what it renders. Components that import each other
 *   (Button and Tooltip) are ordered by the bare imports between them only.
 * - Otherwise by path.
 */

const sourcePattern = /\.tsx?$/;
const skippedPattern = /\.(test|stories|d)\.|\.d\.[^.]+\.ts$/;
const bareModuleImport =
  /^import '@\/ui\/(components\/[^']+\.module\.scss)';$/gm;
const importSpecifier = /from '([^']+)'/g;

function listFiles(folder: string, pattern: RegExp): string[] {
  return readdirSync(folder, { withFileTypes: true })
    .flatMap((entry) => {
      const entryPath = path.join(folder, entry.name);
      if (entry.isDirectory()) {
        return listFiles(entryPath, pattern);
      }
      return pattern.test(entry.name) ? [entryPath] : [];
    })
    .sort();
}

/** `components/badge/...` → `badge`, `icons/...` → `icon`. */
const componentOf = (srcPath: string, file: string): string | undefined => {
  const [root, component] = path.relative(srcPath, file).split(path.sep);
  if (root === 'icons') {
    return 'icon';
  }
  return root === 'components' ? component : undefined;
};

/** The component an import specifier of `file` points to, if any. */
const importedComponent = (
  srcPath: string,
  file: string,
  specifier: string,
): string | undefined => {
  if (specifier.startsWith('@/ui/')) {
    return componentOf(srcPath, path.join(srcPath, specifier.slice(5)));
  }
  if (specifier.startsWith('.')) {
    return componentOf(srcPath, path.resolve(path.dirname(file), specifier));
  }
  return undefined;
};

/** Every SCSS module of the package, in the order of their CSS. */
export function orderCssModules(srcPath: string): string[] {
  const modules = listFiles(srcPath, /\.module\.scss$/);
  const modulesByFolder = new Map<string, string[]>();
  const modulesByComponent = new Map<string, string[]>();
  modules.forEach((module) => {
    const folder = path.dirname(module);
    modulesByFolder.set(folder, [
      ...(modulesByFolder.get(folder) ?? []),
      module,
    ]);
    const component = componentOf(srcPath, module);
    if (component) {
      modulesByComponent.set(component, [
        ...(modulesByComponent.get(component) ?? []),
        module,
      ]);
    }
  });

  // before → after.
  const strong = new Map<string, Set<string>>(
    modules.map((m) => [m, new Set()]),
  );
  const weak = new Map<string, Set<string>>(modules.map((m) => [m, new Set()]));
  const addEdges = (
    edges: Map<string, Set<string>>,
    befores: string[],
    afters: string[],
  ) =>
    befores.forEach((before) =>
      afters.forEach((after) => {
        if (before !== after) {
          edges.get(before)!.add(after);
        }
      }),
    );

  listFiles(srcPath, sourcePattern)
    .filter((file) => !skippedPattern.test(path.basename(file)))
    .forEach((file) => {
      const owned = modulesByFolder.get(path.dirname(file));
      if (!owned) {
        return;
      }
      const source = readFileSync(file, 'utf8');
      const ownComponent = componentOf(srcPath, file);

      [...source.matchAll(bareModuleImport)].forEach(([, module]) => {
        const modulePath = path.join(srcPath, module);
        if (!strong.has(modulePath)) {
          throw new Error(`${file}: no SCSS module ${module}`);
        }
        addEdges(strong, [modulePath], owned);
      });
      [...source.matchAll(importSpecifier)].forEach(([, specifier]) => {
        const component = importedComponent(srcPath, file, specifier);
        if (component && component !== ownComponent) {
          addEdges(weak, modulesByComponent.get(component) ?? [], owned);
        }
      });
    });

  // Components that import each other form a strongly connected group
  // (Tarjan): the groups are ordered by every edge, the modules of a group by
  // the strong edges only.
  const all = new Map<string, Set<string>>(
    modules.map((m) => [m, new Set([...strong.get(m)!, ...weak.get(m)!])]),
  );
  const groupOf = new Map<string, number>();
  const index = new Map<string, number>();
  const low = new Map<string, number>();
  const stack: string[] = [];
  const onStack = new Set<string>();
  let counter = 0;
  let groups = 0;
  const connect = (module: string) => {
    index.set(module, counter);
    low.set(module, counter);
    counter += 1;
    stack.push(module);
    onStack.add(module);
    all.get(module)!.forEach((next) => {
      if (!index.has(next)) {
        connect(next);
        low.set(module, Math.min(low.get(module)!, low.get(next)!));
      } else if (onStack.has(next)) {
        low.set(module, Math.min(low.get(module)!, index.get(next)!));
      }
    });
    if (low.get(module) === index.get(module)) {
      let member: string;
      do {
        member = stack.pop()!;
        onStack.delete(member);
        groupOf.set(member, groups);
      } while (member !== module);
      groups += 1;
    }
  };
  modules.forEach((module) => {
    if (!index.has(module)) {
      connect(module);
    }
  });

  // Kahn's algorithm, the first module by path among the ready ones.
  const edges = new Map<string, Set<string>>(
    modules.map((m) => [
      m,
      new Set(
        [...all.get(m)!].filter(
          (next) =>
            groupOf.get(next) !== groupOf.get(m) || strong.get(m)!.has(next),
        ),
      ),
    ]),
  );
  const incoming = new Map<string, number>(modules.map((m) => [m, 0]));
  edges.forEach((afters) =>
    afters.forEach((after) => incoming.set(after, incoming.get(after)! + 1)),
  );
  const ready = modules.filter((m) => incoming.get(m) === 0);
  const ordered: string[] = [];
  while (ready.length) {
    ready.sort();
    const module = ready.shift()!;
    ordered.push(module);
    edges.get(module)!.forEach((after) => {
      incoming.set(after, incoming.get(after)! - 1);
      if (incoming.get(after) === 0) {
        ready.push(after);
      }
    });
  }
  if (ordered.length !== modules.length) {
    const cycle = modules.filter((m) => !ordered.includes(m));
    throw new Error(
      `The bare SCSS module imports form a cycle: ${cycle
        .map((m) => path.relative(srcPath, m))
        .join(', ')}`,
    );
  }

  return ordered;
}

/** The strong edges as `[before, after]`, for a test of the order. */
export function listBareModuleImports(srcPath: string): [string, string][] {
  return listFiles(srcPath, sourcePattern)
    .filter((file) => !skippedPattern.test(path.basename(file)))
    .flatMap((file) => {
      const owned = listFiles(path.dirname(file), /\.module\.scss$/).filter(
        (module) => path.dirname(module) === path.dirname(file),
      );
      return [...readFileSync(file, 'utf8').matchAll(bareModuleImport)].flatMap(
        ([, module]) =>
          owned.map(
            (after) => [path.join(srcPath, module), after] as [string, string],
          ),
      );
    });
}
