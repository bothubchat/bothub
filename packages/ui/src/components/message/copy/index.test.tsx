import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { styled } from 'styled-components';
import { customRender } from '@/ui/tests';
import { MessageProvider } from '../context';
import { MessageCopyAction } from '.';
import classes from './styles.module.scss';

const renderAction = (action = <MessageCopyAction />) => {
  const onCopy = vi.fn();
  customRender(
    <MessageProvider
      variant="assistant"
      color="default"
      typing={false}
      onCopy={onCopy}
    >
      {action}
    </MessageProvider>,
  );
  return { button: screen.getByRole('button'), onCopy };
};

describe('MessageCopyAction', () => {
  afterEach(() => {
    cleanup();
  });

  test('shows the check mark until it loses the focus', () => {
    const { button, onCopy } = renderAction();
    const copyIcon = button.innerHTML;

    expect(button).toHaveClass('bh-button__text');
    expect(button).not.toHaveClass(classes.copied);

    fireEvent.click(button);
    // Already copied: the second click does nothing.
    fireEvent.click(button);

    expect(onCopy).toHaveBeenCalledTimes(1);
    expect(classes.copied).toBe('bh-message-copy__copied');
    expect(button).toHaveClass(classes.copied);
    expect(button.innerHTML).not.toBe(copyIcon);
    // The CSS of Button comes first (index.tsx).
    expect(getComputedStyle(button).cursor).toBe('default');

    fireEvent.blur(button);

    expect(button).not.toHaveClass(classes.copied);
    expect(button.innerHTML).toBe(copyIcon);
  });

  test('is always a text button, with the props and class of the user', () => {
    const Styled = styled(MessageCopyAction)`
      opacity: 0.5;
    `;
    const { button } = renderAction(
      <Styled
        variant="primary"
        iconSize={40}
        title="Copy"
      />,
    );

    expect(button).toHaveClass('bh-button__text');
    expect(button.title).toBe('Copy');
    expect(button.querySelector('svg')).toHaveClass('bh-icon__size-18');
    expect(getComputedStyle(button).opacity).toBe('0.5');

    fireEvent.click(button);

    expect(button).toHaveClass(classes.copied);
    expect(getComputedStyle(button).opacity).toBe('0.5');
  });
});
