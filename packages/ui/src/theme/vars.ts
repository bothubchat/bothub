import type { Theme } from './types';

const variablePrefix = '--bothub';
const variableRoots = ['colors', 'default.colors', 'tokens'] as const;

const toKebabCase = (value: string): string =>
  value.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

/** `colors.grayScale.gray4` → `--bothub-colors-gray-scale-gray4` */
export function themeVariableName(path: string): string {
  return `${variablePrefix}-${path.split('.').map(toKebabCase).join('-')}`;
}

/**
 * A theme color for a style or an icon: `colors.grayScale.gray4` →
 * `var(--bothub-colors-gray-scale-gray4)`.
 */
export function themeVar(path: string): string {
  return `var(${themeVariableName(path)})`;
}

/** The value of a color or a token in this theme, by its path. */
export function getThemeValue(theme: Theme, path: string): string {
  return path
    .split('.')
    .reduce<unknown>(
      (value, segment) => (value as Record<string, unknown>)?.[segment],
      theme,
    ) as string;
}

/** Every color, default color and token of the theme as a CSS variable. */
export function createThemeCssVariables(theme: Theme): Record<string, string> {
  const variables: Record<string, string> = {};

  const collect = (value: unknown, path: string) => {
    if (typeof value === 'string') {
      variables[themeVariableName(path)] = value;
      return;
    }
    if (value && typeof value === 'object') {
      Object.entries(value).forEach(([key, child]) =>
        collect(child, `${path}.${key}`),
      );
    }
  };

  variableRoots.forEach((root) => collect(getThemeValue(theme, root), root));

  return variables;
}
