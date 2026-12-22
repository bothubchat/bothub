import { describe, test, expect, afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import * as StyledComponents from 'styled-components';
import { customRender } from '@/ui/tests';
import { MessageProvider } from '../context';
import { getMessageLineHeight } from '../components/text';
import { MessageMarkdown } from '.';

type StyledComponentsPrivate = {
  __PRIVATE__: { mainSheet: { toString: () => string } };
};

// In jsdom styled-components keeps the styles in its own sheet.
const getStyles = (): string =>
  // eslint-disable-next-line no-underscore-dangle
  (StyledComponents as unknown as StyledComponentsPrivate).__PRIVATE__.mainSheet
    .toString()
    .replace(/\/\*.*?\*\//g, '');

/**
 * Values of a property the markdown container gives to the element, in the
 * order of the sheet with the media queries: on a phone they all apply and
 * the last one wins.
 */
const getPhoneValues = (element: Element, property: string) => {
  const scopes = new Set<string>();
  for (let node = element.parentElement; node; node = node.parentElement) {
    node.classList.forEach((name) => scopes.add(`.${name}`));
  }
  const targets = [...element.classList].map((name) => `.${name}`);

  return [...getStyles().matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, selectors]) =>
      selectors.split(',').some((selector) => {
        const [scope, target, ...rest] = selector.trim().split(/\s+/);
        return (
          rest.length === 0 && scopes.has(scope) && targets.includes(target)
        );
      }),
    )
    .flatMap(([, , declarations]) =>
      declarations
        .split(';')
        .map((declaration) => declaration.split(':'))
        .filter(([name]) => name.trim() === property)
        .map(([, value]) => value.trim()),
    );
};

describe('markdown node styles', () => {
  afterEach(() => {
    cleanup();
  });

  test.each(['assistant', 'user'] as const)(
    'keeps the line height of the %s message text on a phone',
    (variant) => {
      const { container } = customRender(
        <MessageProvider
          variant={variant}
          color="default"
          typing={false}
        >
          <MessageMarkdown forceMarkdown>{'Text\n\n- item'}</MessageMarkdown>
        </MessageProvider>,
      );
      const lineHeight = String(getMessageLineHeight(variant));

      ['.bh-md-p', '.bh-md-li'].forEach((selector) => {
        const element = container.querySelector(selector);
        expect(element).not.toBeNull();
        expect(getPhoneValues(element!, 'line-height').at(-1)).toBe(lineHeight);
      });
    },
  );
});
