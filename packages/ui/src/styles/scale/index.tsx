import React from 'react';
import { GlobalStyle, toRule } from '../global-style';
import { getScaleDeclarations } from './static';
import { BothubScaleVariant } from './types';

// The scale up to each width of the window, px. The last one that matches wins.
const scaleSteps: Record<
  BothubScaleVariant,
  [maxWidth: number, scale: number][]
> = {
  main: [
    [1600, 0.85],
    [1200, 0.8],
    [1100, 0.75],
    [1060, 0.9],
    [800, 0.85],
    [600, 0.8],
    [550, 0.9],
    [380, 0.8],
    [360, 0.7],
    [290, 0.6],
    [250, 0.5],
    [220, 0.35],
  ],
  dashboard: [
    [2000, 0.95],
    [1800, 0.9],
    [1600, 0.85],
    [1500, 0.8],
    [1400, 0.7],
    [1200, 0.66],
    [1130, 0.63],
    [1060, 0.85],
    [350, 0.8],
    [325, 0.75],
    [305, 0.7],
    [290, 0.6],
    [250, 0.5],
    [210, 0.4],
    [190, 0.3],
    [175, 0.2],
  ],
};

const createScaleStyle = (variant: BothubScaleVariant): string =>
  [
    toRule(':root', getScaleDeclarations(variant)),
    ...scaleSteps[variant].map(
      ([maxWidth, scale]) =>
        `@media (max-width: ${maxWidth}px) { html { --bothub-scale: ${scale}; } }`,
    ),
  ]
    .filter(Boolean)
    .join('\n');

const scaleStyles: Record<BothubScaleVariant, string> = {
  main: createScaleStyle('main'),
  dashboard: createScaleStyle('dashboard'),
};

export interface BothubScaleGlobalStyleProps {
  variant: BothubScaleVariant;
}

/**
 * The scale of the interface by the width of the window: `--bothub-scale`,
 * and with `main` the smallest font size and line height it gives.
 */
export const BothubScaleGlobalStyle: React.FC<BothubScaleGlobalStyleProps> = ({
  variant,
}) => <GlobalStyle>{scaleStyles[variant]}</GlobalStyle>;

export * from './types';
