import type { Preview } from '@storybook/react';
// The CSS of every SCSS module, in the order of the package's styles.css.
import '../packages/ui/src/styles/css-modules';

export const preview: Preview = {
  parameters: {
    backgrounds: {
      options: {
        dark: { name: 'dark', value: '#0E0C15' },
        light: { name: 'light', value: '#FFFFFF' }
      }
    },
    actions: { argTypesRegex: '^on[A-Z].*' },
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/ } },
  },

  initialGlobals: {
    backgrounds: {
      value: 'dark'
    }
  }
};

export default preview;
