import React, { createRef, useState } from 'react';
import { afterEach, describe, expect, test } from 'vitest';
import { act, cleanup } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import type { Components } from 'react-markdown';
import { ServerStyleSheet, styled } from 'styled-components';
import { customRender, TestProvider } from '@/ui/tests';
import { MessageBold, MessageParagraph } from '../components';
import { MessageProvider } from '../context';
import type { MessageVariant } from '../types';
import { MessageMarkdown, type MessageMarkdownProps } from '.';

const block = 'bh-message-markdown';
const customColor = 'rgb(1, 2, 3)';

interface Options extends Partial<MessageMarkdownProps> {
  variant?: MessageVariant;
  color?: string;
  typing?: boolean;
  mode?: 'dark' | 'light';
}

const render = ({
  variant = 'assistant',
  color = 'default',
  typing = false,
  mode = 'dark',
  children = 'Текст',
  ...props
}: Options = {}) =>
  customRender(
    <MessageProvider
      variant={variant}
      color={color}
      typing={typing}
    >
      <MessageMarkdown {...props}>{children}</MessageMarkdown>
    </MessageProvider>,
    { providerProps: { theme: { mode }, children: null } },
  ).container.firstElementChild as HTMLElement;

const short = (element: Element) =>
  [...element.classList].map((name) => name.replace(block, '')).join(' ');

describe('markdown container', () => {
  afterEach(() => {
    cleanup();
  });

  test('has the classes of the variant and the color', () => {
    const classesOf = (options: Options) => {
      const root = render({ forceMarkdown: true, ...options });
      const result = [
        short(root),
        root.style.getPropertyValue('--bothub-message-color'),
      ];
      cleanup();
      return result;
    };

    expect(classesOf({})).toEqual([' __selection-default', '']);
    expect(classesOf({ color: 'green' })).toEqual([
      ' __colored __selection-green',
      '',
    ]);
    expect(classesOf({ color: 'purple', variant: 'user' })).toEqual([
      ' __colored __selection-purple __user',
      '',
    ]);
    expect(classesOf({ color: customColor })).toEqual([
      ' __colored __selection-custom',
      customColor,
    ]);
    expect(classesOf({ color: customColor, mode: 'light' })).toEqual([
      ' __colored __selection-custom __selection-custom-light',
      customColor,
    ]);
  });

  test('passes the ref to the container', () => {
    const ref = createRef<HTMLDivElement>();
    const root = render({ ref } as Options);

    expect(ref.current).toBe(root);
    expect(root).toHaveClass(block);
  });

  test('the cursor is a class of the line while the message is typed', () => {
    const lineOf = (options: Options) => {
      const classes = short(render(options).firstElementChild!);
      cleanup();
      return classes;
    };

    expect(lineOf({})).toBe('__line');
    expect(lineOf({ typing: true })).toBe('__line __typing');
    expect(lineOf({ typing: true, color: 'green' })).toBe(
      '__line __typing __typing-colored',
    );
    expect(lineOf({ typing: true, disableTyping: true })).toBe('__line');
  });

  test('the elements of a message keep their nodes when it is typed', () => {
    let setTyping: (typing: boolean) => void = () => {};
    const Typed = () => {
      const [typing, set] = useState(true);
      setTyping = set;
      return (
        <MessageProvider
          variant="assistant"
          color="default"
          typing={typing}
        >
          <MessageMarkdown>Текст</MessageMarkdown>
        </MessageProvider>
      );
    };
    const { container } = customRender(<Typed />);
    const nodes = [...container.querySelectorAll(`.${block}, .${block} *`)];
    expect(nodes).toHaveLength(3);

    act(() => setTyping(false));

    expect([...container.querySelectorAll(`.${block}, .${block} *`)]).toEqual(
      nodes,
    );
    expect(short(nodes[1])).toBe('__line');
  });

  test('the text of a user message is one paragraph', () => {
    const root = render({ variant: 'user', children: '**a**\nb' });

    expect(root.tagName).toBe('P');
    expect(root.textContent).toBe('**a**\nb');
    expect(root).toHaveClass(
      'bh-message-components-paragraph__user',
      'bh-message-components-paragraph__wrap',
    );
    expect(root).not.toHaveClass('bh-message-components-paragraph__margin');
  });

  test('styles the elements of the message by its container', () => {
    const root = render({
      children: 'a **b** *i*\n\n## `t`\n\n9. li\n10. li\n\n---\n\nz',
    });
    const styleOf = (selector: string) =>
      getComputedStyle(root.querySelector(selector)!);

    expect(styleOf('strong').fontWeight).toBe('700');
    expect(styleOf('em').fontStyle).toBe('italic');
    expect(styleOf('ol').listStyle).toContain('none');
    expect(styleOf('hr').opacity).toBe('0.5');
    // The first and the last element have no outer margin, the others do.
    expect(styleOf('p').marginTop).toBe('0px');
    expect(styleOf('p').marginBottom).not.toBe('0px');
    expect(styleOf('p:last-child').marginBottom).toBe('0px');
    expect(styleOf('p:last-child').marginTop).not.toBe('0px');
  });

  test('the edges win over the margins of the message components', () => {
    const componentsOverride: Components = {
      p: ({ children }) => <MessageParagraph wrap>{children}</MessageParagraph>,
      strong: ({ children }) => <MessageBold>{children}</MessageBold>,
    };
    const root = render({ children: '**a**\n\nb', componentsOverride });
    const [first, last] = [...root.querySelectorAll('p')].map((element) =>
      getComputedStyle(element),
    );

    expect(first.marginTop).toBe('0px');
    expect(first.marginBottom).not.toBe('0px');
    expect(last.marginTop).not.toBe('0px');
    expect(last.marginBottom).toBe('0px');
  });

  test('an app overrides a title with three classes', () => {
    // nextjs-client: the title of an essay card has the class of a title.
    const Title = styled.h2`
      &&& {
        font-size: 33px;
      }
    `;
    const root = render({
      children: '# a\n\n## b',
      componentsOverride: {
        h1: ({ children }) => <Title className="bh-md-title">{children}</Title>,
      },
    });
    const [own, title] = [...root.querySelectorAll('h2')];

    expect(getComputedStyle(own).fontSize).toBe('33px');
    expect(getComputedStyle(own).fontWeight).toBe('600');
    expect(getComputedStyle(title).fontSize).not.toBe('33px');
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(
          <TestProvider>
            <MessageProvider
              variant="assistant"
              color="green"
              typing
            >
              <MessageMarkdown>
                {
                  '# h\n\ntext `code`\n\n```ts\nconst a = 1;\n```\n\n```doc\ntext\n```'
                }
              </MessageMarkdown>
            </MessageProvider>
          </TestProvider>,
        ),
      );

      expect(html).toContain('bh-md-title');
      expect(html).toContain('bh-message-components-document-copy');
      expect(html).toContain('bh-message-components-code-inline');
      expect(html).not.toContain('sc-');
      expect(sheet.getStyleTags()).not.toMatch(
        /bh-md-|::selection|typing-cursor|ai-generated/,
      );
    } finally {
      sheet.seal();
    }
  });
});
