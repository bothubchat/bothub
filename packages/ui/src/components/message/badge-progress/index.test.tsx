import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, screen } from '@testing-library/react';
import { styled } from 'styled-components';
import { customRender } from '@/ui/tests';
import { themeVariableName } from '@/ui/theme';
import { MessageProvider } from '../context';
import type { MessageVariant } from '../types';
import { MessageBadgeProgress } from '.';

const themeColor = (path: string) => `var(${themeVariableName(path)})`;

describe('MessageBadgeProgress', () => {
  afterEach(() => {
    cleanup();
  });

  test('takes its color from the message', () => {
    (
      [
        ['user', 'default', themeColor('colors.accent.primary')],
        ['assistant', 'default', themeColor('default.colors.base.white')],
        ['user', 'green', themeColor('colors.gpt3')],
        ['assistant', 'purple', themeColor('colors.gpt4')],
        ['user', '#b3541e', '#b3541e'],
      ] as [MessageVariant, string, string][]
    ).forEach(([variant, color, loaderColor]) => {
      const { container } = customRender(
        <MessageProvider
          variant={variant}
          color={color}
          typing={false}
        >
          <MessageBadgeProgress color="primary">40%</MessageBadgeProgress>
        </MessageProvider>,
      );

      expect(container.querySelector('svg'), `${variant} ${color}`).toHaveStyle(
        { color: loaderColor },
      );
      cleanup();
    });
  });

  test('passes the DOM props and the class of a styled() wrapper on', () => {
    const Styled = styled(MessageBadgeProgress)`
      opacity: 0.5;
    `;
    customRender(<Styled title="progress">40%</Styled>);

    expect(screen.getByTitle('progress')).toHaveStyle({ opacity: '0.5' });
  });
});
