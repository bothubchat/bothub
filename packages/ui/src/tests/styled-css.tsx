import { renderToString } from 'react-dom/server';
import { ServerStyleSheet } from 'styled-components';
import { TestProvider } from './TestProvider';

/** The CSS styled-components render for an element inside the provider. */
const renderStyledCss = (element: React.ReactNode): string => {
  const sheet = new ServerStyleSheet();
  try {
    renderToString(sheet.collectStyles(<TestProvider>{element}</TestProvider>));
    return sheet.getStyleTags();
  } finally {
    sheet.seal();
  }
};

/**
 * The CSS of the styled components of an element: '' when it renders only
 * plain elements with the classes of SCSS modules.
 */
export const getStyledCss = (element: React.ReactElement): string => {
  const providerRules = new Set(renderStyledCss(null).split('\n'));

  return renderStyledCss(element)
    .split('\n')
    .filter((rule) => !providerRules.has(rule))
    .join('\n');
};
