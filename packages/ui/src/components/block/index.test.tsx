import { describe, test, expect, afterEach, beforeEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet, styled } from 'styled-components';
import { customRender } from '@/ui/tests';
import { TestProvider } from '@/ui/tests/TestProvider';
import {
  Block,
  BlockBody,
  BlockBodyContent,
  BlockHead,
  BlockStyled,
  BlockTitle,
  BlockToolbar,
  BlockToolbarButtons,
} from '.';
import classes from './styles.module.scss';

beforeEach(() => {
  // jsdom has no ResizeObserver, the scrollbar needs it
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}

      unobserve() {}

      disconnect() {}
    },
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const renderBlock = (element: React.ReactElement) => {
  const { container } = customRender(element);
  const root = container.firstElementChild as HTMLElement;

  return {
    root,
    head: root.querySelector<HTMLElement>(`.${classes.head}`),
    body: root.querySelector<HTMLElement>(`.${classes.body}`)!,
    content: root.querySelector<HTMLElement>(`.${classes.content}`)!,
  };
};

describe('block', () => {
  test('the classes are those of the SCSS module', () => {
    expect(Object.entries(classes)).toEqual(
      Object.keys(classes).map((name) => [
        name,
        name === 'root' ? 'bh-block' : `bh-block__${name}`,
      ]),
    );
  });

  test('without a title: no head, the body and its content', () => {
    const { root, head, body, content } = renderBlock(
      <Block toolbar={<span>toolbar</span>}>
        <span>child</span>
      </Block>,
    );

    expect(root.className).toBe('bh-block bh-block__rounded');
    expect(head).toBeNull();
    expect(root.textContent).not.toContain('toolbar');
    expect(root.firstElementChild).toBe(body);
    expect(body.className).toBe('bh-block__body');
    expect(content.className).toBe('bh-block__content');
    expect(content.firstElementChild!.tagName).toBe('SPAN');
  });

  test('a title: the head first, an h2, the head classes on the body', () => {
    const { root, head, body, content } = renderBlock(
      <Block
        title="Title"
        variant="rectangular"
      >
        child
      </Block>,
    );
    const title = head!.firstElementChild!;

    expect(root.className).toBe('bh-block bh-block__rectangular');
    expect(root.firstElementChild).toBe(head);
    expect(head!.className).toBe('bh-block__head bh-block__head-no-toolbar');
    expect(title.tagName).toBe('H2');
    expect(title).toHaveClass('bh-typography__body-xl-semibold');
    expect(title).toHaveTextContent('Title');
    expect(body.className).toBe('bh-block__body bh-block__body-head');
    expect(content.className).toBe('bh-block__content bh-block__content-head');
  });

  test('a title and a toolbar, fullHeight, a background and a className', () => {
    const { root, head, body, content } = renderBlock(
      <Block
        title="Title"
        toolbar={
          <BlockToolbar>
            <BlockToolbarButtons>
              <button type="button">button</button>
            </BlockToolbarButtons>
          </BlockToolbar>
        }
        background={<i data-testid="background" />}
        fullHeight
        className="custom"
      >
        child
      </Block>,
    );
    const toolbar = head!.children[1];

    expect(root.className).toBe('bh-block bh-block__rounded custom');
    expect(head!.className).toBe('bh-block__head bh-block__head-toolbar');
    expect(toolbar).toHaveClass('bh-block__toolbar');
    expect(toolbar.firstElementChild).toHaveClass('bh-block__toolbar-buttons');
    expect(body.firstElementChild!.tagName).toBe('I');
    expect(content.className).toBe(
      'bh-block__content bh-block__content-head bh-block__content-full-height',
    );
  });

  test('legacy styled parts render the block classes', () => {
    const { container } = customRender(
      <BlockStyled
        $variant="rectangular"
        className="custom"
      >
        <BlockHead $toolbar>
          <BlockTitle>title</BlockTitle>
        </BlockHead>
        <BlockBody $head>
          <BlockBodyContent
            $head
            $fullHeight
          />
        </BlockBody>
      </BlockStyled>,
    );
    const root = container.firstElementChild!;
    const [head, body] = Array.from(root.children);

    expect(root).toHaveClass('bh-block', 'bh-block__rectangular', 'custom');
    expect(head).toHaveClass('bh-block__head', 'bh-block__head-toolbar');
    expect(head.firstElementChild!.tagName).toBe('H2');
    expect(body).toHaveClass('bh-block__body', 'bh-block__body-head');
    expect(body.firstElementChild).toHaveClass(
      'bh-block__content',
      'bh-block__content-head',
      'bh-block__content-full-height',
    );
  });

  test('a styled() wrapper adds its class', () => {
    const Wrapped = styled(Block)`
      background: red;
    `;
    const { root } = renderBlock(<Wrapped variant="rectangular" />);

    expect(root).toHaveClass('bh-block', 'bh-block__rectangular');
    expect(root.classList.length).toBeGreaterThan(2);
  });

  test('styled-components renders only the scrollbar CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      renderToString(
        sheet.collectStyles(
          <TestProvider>
            <Block
              title="Title"
              toolbar={<BlockToolbar />}
              fullHeight
            >
              text
            </Block>
          </TestProvider>,
        ),
      );
      const styles = sheet.getStyleTags();

      // The scrollbar and the body's wrapper of it.
      expect(styles).toContain('height:100%;overflow:auto;');
      // No rules of the other parts.
      expect(styles).not.toContain('1061px');
      expect(styles).not.toContain('18px');
      expect(styles).not.toContain('max-height');
      expect(styles).not.toContain('flex-wrap');
    } finally {
      sheet.seal();
    }
  });
});
