import React from 'react';
import { describe, test, expect, afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet, styled } from 'styled-components';
import { customRender, TestProvider } from '@/ui/tests';
import { ActionMessage } from '.';
import classes from './styles.module.scss';

afterEach(() => {
  cleanup();
});

describe('action message', () => {
  test('the classes are those of the SCSS module', () => {
    expect(classes).toEqual({ root: 'bh-action-message' });
  });

  test('a badge with the text inside a centered row', () => {
    const { container, getByText } = customRender(
      <ActionMessage>Context reset</ActionMessage>,
    );
    const root = container.firstElementChild!;
    const badge = root.firstElementChild!.firstElementChild!;

    expect(root.tagName).toBe('DIV');
    expect(root.className).toBe('bh-action-message');
    expect(badge).toHaveClass('bh-badge', 'bh-badge__info');
    expect(getByText('Context reset')).toHaveClass('bh-badge__text');
  });

  test('passes className, style, ref and DOM props through', () => {
    const ref = React.createRef<HTMLDivElement>();
    const { container } = customRender(
      <ActionMessage
        ref={ref}
        className="custom"
        style={{ padding: 4 }}
        id="action"
      >
        text
      </ActionMessage>,
    );
    const root = container.firstElementChild as HTMLElement;

    expect(ref.current).toBe(root);
    expect(root.className).toBe('bh-action-message custom');
    expect(root.style.padding).toBe('4px');
    expect(root).toHaveAttribute('id', 'action');
  });

  test('a styled() wrapper adds its class, `forwardedAs` picks the element', () => {
    const Wrapped = styled(ActionMessage)`
      justify-content: flex-start;
    `;
    const { container } = customRender(
      <Wrapped forwardedAs="section">text</Wrapped>,
    );
    const root = container.firstElementChild!;

    expect(root.tagName).toBe('SECTION');
    expect(root).toHaveClass('bh-action-message');
    expect(root.classList.length).toBeGreaterThan(1);
    expect(root).not.toHaveAttribute('as');
  });

  test('renders no styled-components CSS', () => {
    const collect = (element: React.ReactElement) => {
      const sheet = new ServerStyleSheet();
      try {
        renderToString(sheet.collectStyles(element));
        return sheet.getStyleTags();
      } finally {
        sheet.seal();
      }
    };

    // The provider's global styles only.
    expect(
      collect(
        <TestProvider disableGlobalStyle>
          <ActionMessage>text</ActionMessage>
        </TestProvider>,
      ),
    ).toBe(collect(<TestProvider disableGlobalStyle>{null}</TestProvider>));
  });
});
