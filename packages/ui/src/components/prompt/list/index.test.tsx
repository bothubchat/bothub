import path from 'path';
import postcss from 'postcss';
import { describe, test, expect, afterEach } from 'vitest';
import { cleanup, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet, styled } from 'styled-components';
import { customRender } from '@/ui/tests';
import { PromptCard } from '@/ui/components/prompt';
import { Prompts } from './index';
import classes from './styles.module.scss';

describe('Prompts', () => {
  afterEach(() => {
    cleanup();
  });

  test('renders the classes of the SCSS module', () => {
    expect(classes).toEqual({
      root: 'bh-prompt-list',
      label: 'bh-prompt-list__label',
      list: 'bh-prompt-list__list',
    });

    const { container } = customRender(
      <Prompts
        label="Prompts"
        className="custom"
      >
        <PromptCard>One</PromptCard>
      </Prompts>,
    );
    const root = container.firstElementChild as HTMLElement;
    const label = screen.getByText('Prompts');

    expect(root.getAttribute('class')).toBe('bh-prompt-list custom');
    expect(label.tagName).toBe('H2');
    expect(label).toHaveClass('bh-typography__h3', 'bh-prompt-list__label');
    expect(root.lastElementChild).toHaveClass('bh-prompt-list__list');
    expect(root.lastElementChild?.firstElementChild).toHaveClass(
      'bh-prompt-card',
    );
  });

  test('without a label there is no heading', () => {
    const { container } = customRender(
      <Prompts>
        <PromptCard>One</PromptCard>
      </Prompts>,
    );

    expect(container.querySelector('h2')).toBeNull();
    expect(container.firstElementChild?.children).toHaveLength(1);
  });

  test('a styled() wrapper adds its class', () => {
    const Wrapped = styled(Prompts)`
      gap: 4px;
    `;
    const { container } = customRender(<Wrapped label="Prompts" />);

    expect(container.firstElementChild).toHaveClass('bh-prompt-list');
    expect(container.firstElementChild?.classList.length).toBeGreaterThan(1);
  });

  test('renders no styled-components CSS and needs no provider', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(<Prompts label="Prompts" />),
      );

      expect(html).toContain('bh-prompt-list__label');
      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });

  test('the margin and gap of each breakpoint, after the Typography CSS', async () => {
    // eslint-disable-next-line import/no-relative-packages
    const { compileScss } = await import('../../../../build/scss');
    const { css } = await compileScss(
      path.join(__dirname, 'styles.module.scss'),
      path.resolve(__dirname, '../../..'),
    );
    const media: string[] = [];
    postcss.parse(css).walkAtRules('media', (rule) => {
      rule.walkRules((child) => {
        media.push(`${rule.params} ${child.selector}`);
      });
    });

    expect(media).toEqual([
      '(min-width: 1061px) .bh-prompt-list__label',
      '(min-width: 551px) and (max-width: 1060px) .bh-prompt-list__label',
      '(max-width: 550px) .bh-prompt-list__label',
      '(min-width: 1061px) .bh-prompt-list__list',
      '(min-width: 551px) and (max-width: 1060px) .bh-prompt-list__list',
      '(max-width: 550px) .bh-prompt-list__list',
    ]);
  });
});
