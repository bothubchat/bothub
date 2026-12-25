import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, waitFor } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet } from 'styled-components';
import { Typography } from '@/ui/components/typography';
import { customRender, TestProvider } from '@/ui/tests';
import { MessageProvider } from '../context';
import { MessageReasoningBlock, type ReasoningBlockProps } from '.';

const block = 'bh-message-reasoning-block';

const node = (props: Partial<ReasoningBlockProps> = {}) => (
  <MessageProvider
    variant="assistant"
    color="default"
    typing={false}
  >
    <MessageReasoningBlock
      content="Текст **жирный**"
      buttonText={<Typography>Размышления</Typography>}
      {...props}
    />
  </MessageProvider>
);

const render = (props?: Partial<ReasoningBlockProps>) => {
  const { container, rerender } = customRender(node(props));
  const root = container.firstElementChild as HTMLElement;
  return {
    root,
    button: root.querySelector('button')!,
    getContent: () => root.querySelector<HTMLElement>(`.${block}__content`),
    update: (next: Partial<ReasoningBlockProps>) =>
      rerender(<TestProvider>{node(next)}</TestProvider>),
  };
};

describe('MessageReasoningBlock', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}

        disconnect() {}
      },
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  test('opens by its button, the arrow turns', () => {
    const { root, button, getContent } = render();
    const arrow = button.querySelector('svg')!;

    expect(root.className).toBe(block);
    expect(root.firstElementChild?.className).toBe(`${block}__header`);
    expect(button.className).toBe(`${block}__button`);
    // Without a type, as before.
    expect(button).not.toHaveAttribute('type');
    expect(arrow).toHaveClass('bh-icon', `${block}__arrow`);
    expect(arrow).not.toHaveClass(`${block}__arrow-open`);
    expect(getContent()).toBeNull();

    fireEvent.click(button);

    expect(arrow).toHaveClass(`${block}__arrow-open`);
    const content = getContent()!;
    expect(content.className).toBe(`${block}__content`);
    expect(
      content.style.getPropertyValue('--reasoning-block-animation-duration'),
    ).toBe('0.3s');
    expect(content.querySelector('strong')).toHaveClass(
      'bh-message-components-bold',
      'bh-typography__body-s-regular',
    );
  });

  test('is open while the model reasons, without a transition', async () => {
    const { root, button, getContent, update } = render({ isReasoning: true });

    expect(button.disabled).toBe(true);
    // Only the loader beside the button.
    expect(button.querySelector('svg')).toBeNull();
    expect(button.nextElementSibling?.tagName).toBe('svg');
    expect(getContent()?.className).toBe(
      `${block}__content ${block}__content-reasoning`,
    );
    await waitFor(() => expect(getContent()?.style.height).toBe('auto'));

    update({ isReasoning: false });

    expect(root.querySelector('button')?.disabled).toBe(false);
    expect(getContent()?.className).toBe(`${block}__content`);
    expect(getContent()?.style.height).toBe('0px');
  });

  test('`fullWidth` is a class of the block and of its content', () => {
    const { root, getContent } = render({ fullWidth: true, isReasoning: true });

    expect(root.className).toBe(`${block} ${block}__full-width`);
    expect(getContent()?.className).toBe(
      `${block}__content ${block}__content-reasoning ${block}__full-width`,
    );
  });

  test('has nothing to open without content', () => {
    const { button, getContent } = render({ content: '' });

    expect(button.disabled).toBe(true);
    expect(button.querySelector('svg')).toBeNull();
    fireEvent.click(button);
    expect(getContent()).toBeNull();
  });

  test('its colors win over the ones of the texts in it', () => {
    const { root, button } = render({ isReasoning: true });
    const label = button.querySelector('span')!;

    // The label takes the color and the size of the button.
    expect(getComputedStyle(label).fontSize).toBe('inherit');
    expect(getComputedStyle(label).lineHeight).toBe('inherit');
    expect(
      getComputedStyle(root.querySelector('.bh-message-components-paragraph')!)
        .color,
    ).toBe('var(--bothub-tokens-reasoning-text)');
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(<TestProvider>{node()}</TestProvider>),
      );

      expect(html).toContain(`${block}__button`);
      expect(html).not.toContain('sc-');
      expect(sheet.getStyleTags()).not.toMatch(/fit-content|rotate\(/);
    } finally {
      sheet.seal();
    }
  });
});
