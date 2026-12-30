import postcss from 'postcss';
import * as sass from 'sass';
import { standardDark } from '@/ui/theme/themes';

// The breakpoints of the package, for tests of the compiled CSS in the Node
// environment: what `bh.desktop`, `bh.tablet` and the like have to give.

export interface AdaptiveOptions {
  variant?: 'main' | 'dashboard';
  /** Every range applies up to its width, not only down to the next one. */
  merge?: boolean;
  desktop?: string;
  tablet?: string;
  miniTablet?: string;
  mobile?: string;
  touch?: string;
}

const above = (width: string): string => `${parseInt(width, 10) + 1}px`;

/** `[media query, style]` of every range that has a style, in their order. */
export const getAdaptiveRanges = ({
  variant = 'main',
  merge = false,
  desktop,
  tablet,
  miniTablet,
  mobile,
  touch,
}: AdaptiveOptions): [media: string, style: string][] => {
  const { dashboard } = standardDark;
  const widths = variant === 'main' ? standardDark : dashboard;
  const tabletMax = widths.tablet.maxWidth;
  const mobileMax = widths.mobile.maxWidth;
  const miniTabletMax = dashboard.miniTablet.maxWidth;
  const hasMiniTablet = variant === 'dashboard' && !!miniTablet;
  const ranges: [media: string, style: string | false | undefined][] = merge
    ? [
        ['', desktop],
        [`(max-width: ${tabletMax})`, tablet],
        [`(max-width: ${miniTabletMax})`, hasMiniTablet && miniTablet],
        [`(max-width: ${mobileMax})`, mobile],
      ]
    : [
        [`(min-width: ${above(tabletMax)})`, desktop],
        [
          `(min-width: ${above(hasMiniTablet ? miniTabletMax : mobileMax)}) and (max-width: ${tabletMax})`,
          tablet,
        ],
        [
          `(min-width: ${above(mobileMax)}) and (max-width: ${miniTabletMax})`,
          hasMiniTablet && miniTablet,
        ],
        [`(max-width: ${mobileMax})`, mobile],
      ];

  return [
    ...ranges,
    [
      'only screen and (hover: none) and (pointer: coarse)',
      touch,
    ] as (typeof ranges)[number],
  ].filter((range): range is [string, string] => !!range[1]);
};

/** The ranges as CSS of `selector`; the styles may be nested (`&:hover`). */
export const compileAdaptiveCss = (
  options: AdaptiveOptions,
  selector = '.probe',
): postcss.Root =>
  postcss.parse(
    sass.compileString(
      `${selector} { ${getAdaptiveRanges(options)
        .map(([media, style]) =>
          media ? `@media ${media} { ${style} }` : style,
        )
        .join('\n')} }`,
    ).css,
  );
