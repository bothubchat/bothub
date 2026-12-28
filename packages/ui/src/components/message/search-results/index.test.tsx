import { useState } from 'react';
import { describe, test, expect, afterEach, beforeEach, vi } from 'vitest';
import { act, cleanup, fireEvent } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet } from 'styled-components';
import { customRender, TestProvider } from '@/ui/tests';
import { MessageReasoningBlock } from '../reasoning-block';
import {
  MessageSearchResults,
  MessageSearchResultsItemType,
  MessageSearchResultsProps,
} from '.';

class ResizeObserverMock {
  observe() {}

  unobserve() {}

  disconnect() {}
}

const result = (name: string, url: string): MessageSearchResultsItemType => ({
  url,
  name,
  title: `Title ${name}`,
  date: '2026-01-01',
  content: `Content ${name}`,
});

const PDF_A = result('A', 'https://bothub.chat/a.pdf');
const PDF_B = result('B', 'https://bothub.chat/b.pdf');
const PAGE_C = result('C', 'https://bothub.chat/c');

const getItem = (container: HTMLElement, name: string) =>
  Array.from(container.querySelectorAll('[data-source-title]')).find(
    (title) => title.textContent === `Title ${name}`,
  )!.parentElement!;

// The download button is the only element after the result number.
const getDownloadButton = (item: HTMLElement) =>
  item.querySelector('[data-source-number]')!.parentElement!
    .nextElementSibling as HTMLElement | null;

describe('MessageSearchResults', () => {
  let setProps: (props: Partial<MessageSearchResultsProps>) => void;

  const renderResults = (props: MessageSearchResultsProps) => {
    const Parent = () => {
      const [state, set] = useState(props);
      setProps = (next) => set((prev) => ({ ...prev, ...next }));
      return <MessageSearchResults {...state} />;
    };

    return customRender(<Parent />);
  };

  beforeEach(() => {
    vi.stubGlobal('ResizeObserver', ResizeObserverMock);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  test('shows the download button for every url matching a global regex', () => {
    const { container } = renderResults({
      results: [PDF_A, PDF_B, PAGE_C],
      regexFilterDownloadHandler: /\.pdf$/g,
      pendingMessage: false,
    });

    expect(getDownloadButton(getItem(container, 'A'))).not.toBeNull();
    expect(getDownloadButton(getItem(container, 'B'))).not.toBeNull();
    expect(getDownloadButton(getItem(container, 'C'))).toBeNull();
  });

  test('calls the latest download handler with the result and its index', () => {
    const firstHandler = vi.fn();
    const lastHandler = vi.fn();
    const { container } = renderResults({
      results: [PDF_A, PDF_B],
      regexFilterDownloadHandler: /\.pdf$/,
      downloadHandler: firstHandler,
      pendingMessage: false,
    });

    act(() => setProps({ downloadHandler: lastHandler }));
    fireEvent.click(getDownloadButton(getItem(container, 'B'))!);

    expect(firstHandler).not.toHaveBeenCalled();
    expect(lastHandler).toHaveBeenCalledWith(PDF_B, 1);
  });

  test('keeps the item of a result when the results are reordered', () => {
    const { container } = renderResults({
      results: [PDF_A, PDF_B],
      pendingMessage: false,
    });
    const item = getItem(container, 'A');

    act(() => setProps({ results: [PDF_B, PDF_A] }));

    expect(getItem(container, 'A')).toBe(item);
  });

  test('renders results with the same url without key warnings', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { container } = renderResults({
      results: [PDF_A, { ...PDF_A, name: 'A2', title: 'Title A2' }],
      pendingMessage: false,
    });

    expect(container.querySelectorAll('[data-source-title]')).toHaveLength(2);
    expect(error).not.toHaveBeenCalled();
  });

  test('has the classes of the module', () => {
    const block = 'bh-message-search-results';
    const { container } = renderResults({
      results: [PDF_A],
      regexFilterDownloadHandler: /\.pdf$/,
      pendingMessage: false,
    });
    const list = container.firstElementChild as HTMLElement;
    const item = list.firstElementChild as HTMLElement;
    const [link, header, title, content] = Array.from(item.children);

    expect(list.tagName).toBe('UL');
    expect(list.className).toBe(block);
    expect(item.tagName).toBe('LI');
    expect(item.className).toBe(`${block}__item`);
    expect(link.className).toBe(`${block}__link`);
    expect(link).toHaveAttribute('href', PDF_A.url);
    expect(header.className).toBe(`${block}__header`);
    expect(header.querySelector('[data-source-name]')).toHaveClass(
      'bh-typography',
      `${block}__name`,
    );
    expect(
      header.querySelector('[data-source-number]')?.parentElement?.className,
    ).toBe(`${block}__number`);
    expect(getDownloadButton(item)?.className).toBe(`${block}__download`);
    expect(title.tagName).toBe('P');
    expect(title).toHaveClass(
      'bh-typography__body-l-semibold',
      `${block}__title`,
    );
    expect(content.className).toBe(`${block}__content`);
    expect(content).toHaveAttribute('data-has-overflow', 'false');

    act(() => setProps({ pendingMessage: true }));

    expect(link.className).toBe(`${block}__link ${block}__link-pending`);
  });

  test('its titles keep their color in a reasoning block', () => {
    const { container } = customRender(
      <MessageReasoningBlock
        isReasoning
        buttonText="text"
        content={
          <MessageSearchResults
            results={[PDF_A]}
            pendingMessage={false}
          />
        }
      />,
    );
    const colorOf = (selector: string) =>
      getComputedStyle(container.querySelector(selector)!).color;

    expect(colorOf('[data-source-title]')).toBe(
      'var(--bothub-colors-base-white)',
    );
    expect(colorOf('[data-source-name]')).toBe(
      'var(--bothub-colors-base-white)',
    );
    expect(colorOf('[data-source-number]')).toBe('rgb(255, 255, 255)');
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(
          <TestProvider>
            <MessageSearchResults
              results={[PDF_A]}
              regexFilterDownloadHandler={/\.pdf$/}
              pendingMessage={false}
            />
          </TestProvider>,
        ),
      );

      expect(html).toContain('bh-message-search-results__download');
      expect(html).not.toContain('sc-');
      expect(sheet.getStyleTags()).not.toMatch(/not-allowed|-webkit-mask/);
    } finally {
      sheet.seal();
    }
  });
});
