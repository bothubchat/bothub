import { describe, test, expect, afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import { customRender } from '@/ui/tests';
import { MessageProvider } from '../context';
import { MessageTimestamp } from '.';
import classes from './styles.module.scss';

const TIME = new Date(2026, 0, 1, 9, 5).getTime();

describe('MessageTimestamp', () => {
  afterEach(() => {
    cleanup();
  });

  test('shows the edited label after the time, at the edge', () => {
    const { container } = customRender(
      <MessageTimestamp
        time={TIME}
        edited
        editedText="edited"
      />,
    );

    expect(container.textContent).toBe('09:05edited');
  });

  test('does not print undefined without the edited label', () => {
    const { container } = customRender(
      <MessageTimestamp
        time={TIME}
        edited
      />,
    );

    expect(container.textContent).toBe('09:05');
  });

  // A message that is still being sent has a label before it has a time.
  test('shows the label of a message without a time', () => {
    const { container } = customRender(
      <MessageTimestamp
        edited
        editedText="sending"
      />,
    );

    expect(container.textContent).toBe('sending');
  });

  test('renders nothing without a time and a label', () => {
    const { container } = customRender(<MessageTimestamp />);

    expect(container.textContent).toBe('');
  });

  test('hides the time of a user message until hover, not the label', () => {
    const renderTimestamp = (variant: 'user' | 'assistant') => {
      const { container } = customRender(
        <MessageProvider
          variant={variant}
          color="default"
          typing={false}
        >
          <MessageTimestamp
            time={TIME}
            edited
            editedText="edited"
          />
        </MessageProvider>,
      );
      const root = container.firstElementChild!;
      const [time, label] = Array.from(root.children);
      const result = {
        root: root.className,
        time: time.className,
        reveal: time.getAttribute('data-message-reveal'),
        label: label.className,
        labelReveal: label.getAttribute('data-message-reveal'),
      };
      cleanup();
      return result;
    };

    expect(classes).toEqual({
      root: 'bh-message-timestamp',
      text: 'bh-message-timestamp__text',
    });
    expect(renderTimestamp('user')).toEqual({
      root: classes.root,
      time: `${classes.text} bh-message__reveal`,
      reveal: 'true',
      label: classes.text,
      labelReveal: null,
    });
    expect(renderTimestamp('assistant')).toEqual({
      root: classes.root,
      time: classes.text,
      reveal: null,
      label: classes.text,
      labelReveal: null,
    });
  });
});
