import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent } from '@testing-library/react';
import { customRender } from '@/ui/tests';
import { MessageProvider } from '../../../context';
import { MessageMultilineCode } from '.';

const code = 'const a = 1;\nconst b = 2;';

const render = ({
  onlyCode,
  onCodeCopy,
}: { onlyCode?: boolean; onCodeCopy?: (code: string) => void } = {}) =>
  customRender(
    <MessageProvider
      variant="assistant"
      color="default"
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
});
