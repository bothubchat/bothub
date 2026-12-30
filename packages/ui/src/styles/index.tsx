import React, { useContext, useMemo } from 'react';
import { ThemeContext } from '@/ui/theme/hook';
import { NestedThemeStyleContext } from '@/ui/theme/nested';
import { getThemeValue, themeVar } from '@/ui/theme/vars';
import { useIsomorphicLayoutEffect } from '@/ui/utils/useIsomorphicLayoutEffect';
import { GlobalStyle } from './global-style';
import { BothubScaleGlobalStyle, BothubScaleVariant } from './scale';
import { scaleValue } from './scale/static';

export interface BothubGlobalStyleProps {
  margin?: string;
  scale?: BothubScaleVariant | null;
}

const scrollbarSize = scaleValue('width', '6px');

// In a style of its own, after an app's CSS file: the same rules of a reset
// have to lose.
const createPageStyle = (getColor: (path: string) => string): string =>
  `
body { transition: background-color 0.3s; background: ${getColor('colors.base.black')}; }
body::-webkit-scrollbar { width: ${scrollbarSize}; height: ${scrollbarSize}; background: ${getColor('colors.grayScale.gray4')}; }
body::-webkit-scrollbar-thumb { background: ${getColor('colors.accent.primaryLight')}; }
body::-webkit-scrollbar-track { background: ${getColor('colors.grayScale.gray5')}; }
body::-webkit-scrollbar-corner { display: none; }
* { box-sizing: border-box; }
a { text-decoration: none; color: ${themeVar('colors.base.white')}; }
`.trim();

const pageStyle = createPageStyle(themeVar);

/**
 * The style of the page. `body` is outside the wrapper of a nested
 * ThemeProvider with its variables: there it gets the colors themselves.
 */
const usePageStyle = (): string => {
  const isNested = useContext(NestedThemeStyleContext) !== null;
  const theme = useContext(ThemeContext);

  return useMemo(
    () =>
      isNested && theme
        ? createPageStyle((path) => getThemeValue(theme, path))
        : pageStyle,
    [isNested, theme],
  );
};

export const BothubGlobalStyle: React.FC<BothubGlobalStyleProps> = ({
  margin,
  scale = null,
}) => {
  const style = usePageStyle();
  // A layout effect, so that the variable is set before the children read
  // the layout: setting it later restyles the whole page once more
  useIsomorphicLayoutEffect(() => {
    const resizeListener = () => {
      const height = window.innerHeight * 0.01;

      document.documentElement.style.setProperty('--bothub-vh', `${height}px`);
    };

    resizeListener();
    window.addEventListener('resize', resizeListener);

    return () => {
      window.removeEventListener('resize', resizeListener);
    };
  }, []);

  return (
    <>
      <GlobalStyle>{style}</GlobalStyle>
      {typeof margin === 'string' && (
        <GlobalStyle>
          {`body { margin: ${scaleValue('margin', margin)} !important; }`}
        </GlobalStyle>
      )}
      {scale !== null && <BothubScaleGlobalStyle variant={scale} />}
    </>
  );
};

export * from './scale';
