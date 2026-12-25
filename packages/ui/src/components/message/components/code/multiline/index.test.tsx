import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, waitFor } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { css, ServerStyleSheet } from 'styled-components';
import { customRender, TestProvider } from '@/ui/tests';
import { MessageProvider } from '../../../context';
import type { MessageVariant } from '../../../types';
import {
  MessageMultilineCode,
  MessageMultilineCodeBody,
  MessageMultilineCodeFooter,
  MessageMultilineCodeHead,
  MessageMultilineCodeLanguage,
  MessageMultilineCodeStyled,
} from '.';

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

  test('renders the plain code on the server, without styled-components', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(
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
      );

      expect(html).toContain(`${block}-content__code`);
      expect(html).not.toContain('sc-');
      expect(sheet.getStyleTags()).not.toMatch(/monospace|0D1220|38px/i);
    } finally {
      sheet.seal();
    }
  });

  test('the parts select and render the classes of a code block', () => {
    const selectors = css`
      && ${MessageMultilineCodeStyled}, && ${MessageMultilineCodeBody} {
        margin: 0;
      }
      ${MessageMultilineCodeHead} ${MessageMultilineCodeLanguage},
      ${MessageMultilineCodeFooter} {
        margin: 0;
      }
    `.join('');
    expect(selectors).toContain(`&& .${block},`);
    expect(selectors).toContain(`&& .${block}__body {`);
    expect(selectors).toContain(`.${block}__head .${block}__language,`);
    expect(selectors).toContain(`.${block}__footer {`);

    const { container } = customRender(
      <MessageMultilineCodeStyled>
        <MessageMultilineCodeHead
          $messageVariant="user"
          $messageColor="default"
        >
          <MessageMultilineCodeLanguage
            $messageVariant="assistant"
            $messageColor={customColor}
          >
            ts
          </MessageMultilineCodeLanguage>
        </MessageMultilineCodeHead>
        <MessageMultilineCodeBody />
        <MessageMultilineCodeFooter
          $messageVariant="assistant"
          $messageColor="green"
        />
      </MessageMultilineCodeStyled>,
    );
    const root = container.firstElementChild as HTMLElement;
    const [head, body, footer] = Array.from(root.children);
    const language = head.firstElementChild as HTMLElement;

    expect(root).toHaveClass(block);
    expect(head).toHaveClass(`${block}__head`, `${block}__head-user`);
    expect(language).toHaveClass(
      `${block}__language-custom`,
      'bh-typography__body-l-medium',
    );
    expect(language.style.getPropertyValue('--bothub-message-color')).toBe(
      customColor,
    );
    expect(body).toHaveClass(`${block}__body`);
    // The footer is a head too, `${MessageMultilineCodeHead}` selects both.
    expect(footer).toHaveClass(
      `${block}__head`,
      `${block}__head-colored`,
      `${block}__footer`,
    );
  });
});
