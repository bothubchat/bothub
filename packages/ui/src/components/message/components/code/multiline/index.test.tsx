import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, waitFor } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { customRender, TestProvider } from '@/ui/tests';
import { MessageProvider } from '../../../context';
import type { MessageVariant } from '../../../types';
import { MessageMultilineCode } from '.';

const code = 'const a = 1;\nconst b = 2;';

const block = 'bh-message-components-code-multiline';
const customColor = 'rgb(1, 2, 3)';

const render = ({
  onlyCode,
  onCodeCopy,
  variant = 'assistant',
  color = 'default',
}: {
  onlyCode?: boolean;
  onCodeCopy?: (code: string) => void;
  variant?: MessageVariant;
  color?: string;
} = {}) =>
  customRender(
    <MessageProvider
      variant={variant}
      color={color}
      typing={false}
      onCodeCopy={onCodeCopy}
    >
      <MessageMultilineCode
        className="language-ts"
        copyLabel="Копировать"
        onlyCode={onlyCode}
      >
        {code}
      </MessageMultilineCode>
    </MessageProvider>,
  );

describe('MessageMultilineCode', () => {
  afterEach(() => {
    cleanup();
  });

  test('copies the code from the head and from under the code', () => {
    const onCodeCopy = vi.fn();
    const { getAllByRole } = render({ onCodeCopy });
    const buttons = getAllByRole('button');
    expect(buttons).toHaveLength(2);

    buttons.forEach((button) => fireEvent.click(button));

    expect(onCodeCopy.mock.calls).toEqual([[code], [code]]);
  });

  test('keeps the bottom button under the code, out of its scroll', () => {
    const { container, getAllByRole } = render();
    const codeBlock = container.querySelector('[data-codeblock]');
    const bottom = getAllByRole('button')[1];

    expect(codeBlock?.contains(bottom)).toBe(false);
    expect(
      codeBlock?.compareDocumentPosition(bottom) ??
        Node.DOCUMENT_POSITION_PRECEDING,
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  test('has no copy buttons when only the code is shown', () => {
    const { queryAllByRole } = render({ onlyCode: true });

    expect(queryAllByRole('button')).toHaveLength(0);
  });

  // Without Typography's classes: `head`, `language`, `copy`, `code` of the
  // block, short.
  const classesOf = (root: Element) => {
    const short = (element: Element | null | undefined) =>
      [...(element?.classList ?? [])]
        .filter((name) => !name.startsWith('bh-typography'))
        .map((name) => name.replace(block, ''))
        .join(' ');
    const [head, body, footer] = Array.from(root.children);
    return {
      root: short(root),
      head: short(head),
      language: short(head.firstElementChild),
      copy: short(head.querySelector('button')),
      body: short(body),
      content: short(body.firstElementChild),
      footer: short(footer),
    };
  };

  test('has the classes of the variant and the color', () => {
    const base = {
      root: '',
      head: '__head',
      language: '__language',
      copy: '-copy -copy__default',
      body: '__body',
      content: '-content',
      footer: '__head __footer',
    };
    const getClasses = (variant: MessageVariant, color: string) => {
      const root = render({ variant, color }).container
        .firstElementChild as HTMLElement;
      const classes = classesOf(root);
      const style = root.getAttribute('style');
      cleanup();
      return { classes, style };
    };

    expect(getClasses('assistant', 'default')).toEqual({
      classes: base,
      style: null,
    });
    expect(getClasses('assistant', 'green')).toEqual({
      classes: {
        ...base,
        head: '__head __head-colored',
        language: '__language __language-green',
        copy: '-copy -copy__green',
        footer: '__head __head-colored __footer',
      },
      style: null,
    });
    // Any other color is set once, on the block: its parts inherit it.
    expect(getClasses('assistant', customColor)).toEqual({
      classes: {
        ...base,
        head: '__head __head-colored',
        language: '__language __language-custom',
        copy: '-copy -copy__custom',
        footer: '__head __head-colored __footer',
      },
      style: `--bothub-message-color: ${customColor};`,
    });
    // The selected language keeps the colors of the message.
    expect(getClasses('user', 'purple').classes).toEqual({
      ...base,
      head: '__head __head-user',
      language: '__language __language-purple __language-user',
      copy: '-copy -copy__user',
      footer: '__head __head-user __footer',
    });
  });

  test('the copied button has a class until it can copy again', () => {
    const [button] = render().getAllByRole('button');
    const copied = `${block}-copy__copied`;

    expect(button.getAttribute('type')).toBe('button');
    expect(button).not.toHaveClass(copied);
    fireEvent.click(button);
    expect(button).toHaveClass(copied);
    expect(button).toHaveClass(`${block}-copy`, `${block}-copy__default`);
  });

  test('the code has its classes before the language, highlighted too', async () => {
    const { container } = render({ color: 'green' });
    const own = (state: string) =>
      `${block}-content__code ${block}-content__${state} ${block}-content__green ts`;

    await waitFor(() =>
      expect(container.querySelector('code.hljs')).not.toBeNull(),
    );
    expect(container.querySelector('code')?.className).toBe(
      `${own('highlighted')} hljs language-typescript`,
    );
  });

  test('renders the plain code on the server', () => {
    expect(
      renderToString(
        <TestProvider>
          <MessageProvider
            variant="assistant"
            color="default"
            typing={false}
          >
            <MessageMultilineCode className="language-ts">
              {code}
            </MessageMultilineCode>
          </MessageProvider>
        </TestProvider>,
      ),
    ).toContain(`${block}-content__code`);
  });

  describe('the plain code before it is highlighted', () => {
    const getPlain = (markdown: string) => {
      const container = document.createElement('div');
      container.innerHTML = renderToString(
        <TestProvider>
          <MessageMultilineCode
            className="language-ts"
            lazy
          >
            {markdown}
          </MessageMultilineCode>
        </TestProvider>,
      );
      const element = container.querySelector('code')!;
      const [text, last] = Array.from(element.childNodes).filter(
        ({ nodeType }) => nodeType !== Node.COMMENT_NODE,
      );
      return last ? [text.textContent, last.textContent] : text.textContent;
    };

    test('has every line, the last one apart for the cursor', () => {
      expect(getPlain('one\ntwo\nthree')).toEqual(['one\ntwo', 'three']);
      // The end of a line that is typed.
      expect(getPlain('one\ntwo\n')).toEqual(['one', 'two']);
      expect(getPlain('one')).toBe('one');
    });
  });

  describe('lazy', () => {
    // The chunk is loaded before the tests, whatever the load of the machine.
    beforeAll(async () => {
      await import('./content/highlighted');
    });

    afterEach(() => {
      vi.unstubAllGlobals();
    });

    const isHighlighted = (container: HTMLElement) =>
      container.querySelector('code.hljs') !== null;

    const renderLazy = (lazy = true) =>
      customRender(
        <MessageMultilineCode
          className="language-ts"
          onlyCode
          lazy={lazy}
        >
          {code}
        </MessageMultilineCode>,
      ).container;

    test('is highlighted once it is within a screen of the window', async () => {
      const observers: {
        callback: IntersectionObserverCallback;
        options?: IntersectionObserverInit;
        targets: Element[];
        disconnect: () => void;
      }[] = [];
      vi.stubGlobal(
        'IntersectionObserver',
        class {
          targets: Element[] = [];

          disconnect = vi.fn();

          constructor(
            public callback: IntersectionObserverCallback,
            public options?: IntersectionObserverInit,
          ) {
            observers.push(this);
          }

          observe(element: Element) {
            this.targets.push(element);
          }
        },
      );

      const container = renderLazy();
      expect(observers).toHaveLength(1);
      const [{ callback, options, targets, disconnect }] = observers;
      expect(options).toEqual({ rootMargin: '100% 0px' });
      expect(targets).toEqual([container.querySelector('[data-codeblock]')]);

      const notify = (isIntersecting: boolean) =>
        act(async () =>
          callback(
            [{ isIntersecting } as IntersectionObserverEntry],
            {} as IntersectionObserver,
          ),
        );
      await notify(false);
      // As long as an eager block takes.
      const eager = renderLazy(false);
      await waitFor(() => expect(isHighlighted(eager)).toBe(true));
      expect(isHighlighted(container)).toBe(false);
      expect(container.querySelector('code')).toHaveClass(
        `${block}-content__plain`,
      );
      expect(observers).toHaveLength(1);

      await notify(true);
      await waitFor(() => expect(isHighlighted(container)).toBe(true));
      expect(disconnect).toHaveBeenCalled();
    });

    test('is highlighted at once without IntersectionObserver', async () => {
      vi.stubGlobal('IntersectionObserver', undefined);
      const container = renderLazy();

      await waitFor(() => expect(isHighlighted(container)).toBe(true));
    });
  });
});
