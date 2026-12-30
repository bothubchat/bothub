import React from 'react';
import { describe, test, expect, afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import { customRender } from '@/ui/tests';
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

  test('`as` changes the element', () => {
    const { container } = customRender(
      <ActionMessage {...{ as: 'section' }}>text</ActionMessage>,
    );
    const root = container.firstElementChild!;

    expect(root.tagName).toBe('SECTION');
    expect(root).toHaveClass('bh-action-message');
    expect(root).not.toHaveAttribute('as');
  });
});
