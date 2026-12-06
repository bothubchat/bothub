import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { cleanup } from '@testing-library/react';
import { MARKDOWN_CORPUS, customRender } from '@/ui/tests';
import { MessageProvider } from '../context';
import { MessageMarkdown } from '.';
import { loadMath } from './math-loader';

const render = (markdown: string) =>
  customRender(
    <MessageProvider
      variant="assistant"
      color="default"
      typing={false}
    >
      <MessageMarkdown>{markdown}</MessageMarkdown>
    </MessageProvider>,
  ).container;

// The text a reader sees outside the elements matched by `skip`.
const getText = (root: Element, skip: string): string => {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let text = '';
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.parentElement?.closest(skip)) {
      text += node.textContent;
    }
  }
  return text;
};

const getProse = (root: Element) => getText(root, 'code, .katex');

describe('markdown corpus', () => {
  beforeAll(async () => {
    await loadMath();
  });

  afterEach(() => {
    cleanup();
  });

  describe.each(MARKDOWN_CORPUS)('$id', ({ markdown, formulas }) => {
    test('renders only its formulas', () => {
      expect(render(markdown).querySelectorAll('.katex')).toHaveLength(
        formulas,
      );
    });

    test('shows no markup and no escapes as text', () => {
      const prose = getProse(render(markdown));

      expect(prose).not.toMatch(/\*\*|\\\$|\\\|/);
    });

    test('shows dollars as they are, code included', () => {
      const text = getText(render(markdown), '.katex');

      expect(text).not.toMatch(/\\\$|\uFFFC/);
    });

    test('renders document blocks as text, not code', () => {
      const root = render(markdown);

      expect(
        root.querySelector('.ai-generated-document-content')?.closest('pre') ??
          null,
      ).toBeNull();
    });
  });
});
