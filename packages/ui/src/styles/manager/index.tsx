import React, { useMemo } from 'react';
import { StyleSheetManager, createGlobalStyle } from 'styled-components';
import {
  BothubStyleSheetDashboardPlugin,
  BothubStyleSheetMainPlugin,
} from './plugin';
import { getScaleDeclarations } from '../scale/static';

export type BothubStyleSheetManagerProps = React.ComponentProps<
  typeof StyleSheetManager
> & {
  variant?: 'main' | 'dashboard';
};

const scaleDeclarations = {
  main: getScaleDeclarations('main'),
  dashboard: getScaleDeclarations('dashboard'),
};

// The stylis plugins scale the styled components' CSS. Static CSS (SCSS
// modules) scales the same way when these variables are set, see
// `scaleValue` in styles/scale/static.ts.
const StaticScaleStyle = createGlobalStyle<{
  $variant: 'main' | 'dashboard';
}>`
  :root {
    ${({ $variant }) =>
      Object.entries(scaleDeclarations[$variant])
        .map(([name, value]) => `${name}: ${value};`)
        .join('\n')}
  }
`;

export const BothubStyleSheetManager = ({
  children,
  variant = 'dashboard',
  ...props
}: BothubStyleSheetManagerProps) => {
  // The same element while the variant doesn't change: a global style
  // re-inserts its rules whenever it renders (styled-components re-runs its
  // effect for new props), and that restyles the whole page.
  const scaleStyle = useMemo(
    () => <StaticScaleStyle $variant={variant} />,
    [variant],
  );

  return (
    <StyleSheetManager
      {...props}
      stylisPlugins={[
        variant === 'dashboard'
          ? BothubStyleSheetDashboardPlugin
          : BothubStyleSheetMainPlugin,
      ]}
    >
      {scaleStyle}
      {children}
    </StyleSheetManager>
  );
};
