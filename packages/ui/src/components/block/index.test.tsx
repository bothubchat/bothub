import { describe, test, expect, afterEach, beforeEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import { customRender } from '@/ui/tests';
import { Block } from '.';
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
        toolbar={<button type="button">button</button>}
        background={<i data-testid="background" />}
        fullHeight
        className="custom"
      >
        child
      </Block>,
    );

    expect(root.className).toBe('bh-block bh-block__rounded custom');
    expect(head!.className).toBe('bh-block__head bh-block__head-toolbar');
    expect(head!.children[1]).toHaveTextContent('button');
    expect(body.firstElementChild!.tagName).toBe('I');
    expect(content.className).toBe(
      'bh-block__content bh-block__content-head bh-block__content-full-height',
    );
  });

  test('the body scrolls in a secondary Scrollbar with top and bottom shadows', () => {
    const { body, content } = renderBlock(<Block>child</Block>);
    const wrapper = body.firstElementChild as HTMLElement;
    const scrolling = wrapper.firstElementChild as HTMLElement;
    const layer = wrapper.lastElementChild as HTMLElement;

    expect(wrapper.className).toBe('bh-scrollbar__wrapper');
    expect(scrolling.className).toBe(
      'bh-scrollbar bh-scrollbar__enabled bh-scrollbar__secondary bh-scrollbar__size-6 bh-block__body-scrollbar',
    );
    expect(scrolling.firstElementChild).toBe(content);
    expect(layer.className).toBe('bh-scrollbar__shadows');
  });

  test("the body's scrollbar class comes after the Scrollbar CSS", () => {
    const { body } = renderBlock(<Block>child</Block>);
    const scrolling = body.querySelector<HTMLElement>(
      `.${classes['body-scrollbar']}`,
    )!;
    const style = getComputedStyle(scrolling);

    // Over the `height: inherit` of the Scrollbar.
    expect(style.height).toBe('100%');
    expect(style.overflow).toBe('auto');
    expect(style.position).toBe('relative');
  });
});
