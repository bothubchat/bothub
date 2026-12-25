import path from 'path';
import postcss from 'postcss';
import { describe, test, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet, styled } from 'styled-components';
import { customRender, TestProvider } from '@/ui/tests';
import { standardDark } from '@/ui/theme';
import { PromptCard } from './index';
import classes from './styles.module.scss';

/** `<media> <selector>` → declarations of the compiled module, in order. */
const readRules = async (): Promise<[string, string][]> => {
  // eslint-disable-next-line import/no-relative-packages
  const { compileScss } = await import('../../../../build/scss');
  const { css } = await compileScss(
    path.join(__dirname, 'styles.module.scss'),
    path.resolve(__dirname, '../../..'),
  );
  const rules: [string, string][] = [];
  postcss.parse(css).walkRules((rule) => {
    const parent = rule.parent as postcss.AtRule;
    rules.push([
      `${parent.type === 'atrule' ? `${parent.params} ` : ''}${rule.selector}`,
      (rule.nodes as postcss.Declaration[])
        .map(({ prop, value }) => `${prop}: ${value}`)
        .join('; '),
    ]);
  });
  return rules;
};

describe('PromptCard', () => {
  afterEach(() => {
    cleanup();
  });

  test('shows the copied icon after a click, not on focus', () => {
    const onCopy = vi.fn();

    const { container } = customRender(
      <PromptCard onCopy={onCopy}>Write a poem</PromptCard>,
    );

    const card = container.firstElementChild as HTMLElement;
    const getIconPaths = () =>
      [...card.querySelectorAll('svg path')]
        .map((path) => path.getAttribute('d'))
        .join();
    const copyIcon = getIconPaths();

    fireEvent.focus(card);
    expect(getIconPaths()).toBe(copyIcon);

    fireEvent.click(screen.getByText('Write a poem'));
    expect(onCopy).toHaveBeenCalledWith('Write a poem');
    expect(getIconPaths()).not.toBe(copyIcon);
  });

  test('renders the classes of the SCSS module', () => {
    expect(classes).toEqual({
      root: 'bh-prompt-card',
      content: 'bh-prompt-card__content',
    });

    const { container } = customRender(
      <PromptCard className="custom">Write a poem</PromptCard>,
    );
    const card = container.firstElementChild as HTMLElement;

    expect(card.getAttribute('class')).toBe('bh-prompt-card custom');
    expect(card).toHaveAttribute('tabindex', '0');
    expect(card.firstElementChild).toHaveClass('bh-prompt-card__content');
    expect(screen.getByText('Write a poem')).toHaveClass(
      'bh-typography',
      'bh-typography__body-m-regular',
    );
    expect(card.querySelector('svg')).toHaveClass(
      'bh-icon',
      'bh-icon__size-24',
    );
  });

  test('the icon takes the accent color while focused', () => {
    // A color as the DOM normalizes it.
    const toCss = (color: string) => {
      const element = document.createElement('i');
      element.style.color = color;
      return element.style.color;
    };
    const { container } = customRender(<PromptCard>Write a poem</PromptCard>);
    const card = container.firstElementChild as HTMLElement;
    const icon = () => card.querySelector('svg') as SVGElement;

    expect(icon().style.color).toBe(toCss(standardDark.colors.base.white));
    fireEvent.focus(card);
    expect(icon().style.color).toBe(
      toCss(standardDark.colors.accent.primaryLight),
    );
    fireEvent.blur(card);
    expect(icon().style.color).toBe(toCss(standardDark.colors.base.white));
  });

  test('a styled() wrapper adds its class, tabIndex is passed', () => {
    const Wrapped = styled(PromptCard)`
      max-width: 300px;
    `;
    const { container } = customRender(
      <Wrapped tabIndex={-1}>Write a poem</Wrapped>,
    );
    const card = container.firstElementChild as HTMLElement;

    expect(card).toHaveClass('bh-prompt-card');
    expect(card.classList.length).toBeGreaterThan(1);
    expect(card).toHaveAttribute('tabindex', '-1');
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(
          <TestProvider>
            <PromptCard>Write a poem</PromptCard>
          </TestProvider>,
        ),
      );

      expect(html).toContain('bh-prompt-card');
      // Only the global styles of the provider.
      expect(sheet.getStyleTags()).not.toContain('bh-prompt-card');
      expect(sheet.getStyleTags()).not.toMatch(/box-shadow|1290px/);
    } finally {
      sheet.seal();
    }
  });

  test('the hover and focus rules and the padding of each breakpoint', async () => {
    const rules = await readRules();
    const shadow =
      'box-shadow: inset 0px 0px 0px 1px var(--bothub-colors-accent-primary)';

    expect(rules).toEqual(
      expect.arrayContaining([
        ['.bh-prompt-card:hover', shadow],
        ['.bh-prompt-card:focus', `cursor: default; ${shadow}`],
        [
          '(min-width: 1061px) .bh-prompt-card',
          expect.stringMatching(/^padding: calc\(.* \* 16px\)$/),
        ],
        [
          '(min-width: 551px) and (max-width: 1060px) .bh-prompt-card',
          expect.stringMatching(/^padding: calc\(.* \* 14px\)$/),
        ],
        [
          '(max-width: 550px) .bh-prompt-card',
          expect.stringMatching(/^padding: calc\(.* \* 10px\)$/),
        ],
      ]),
    );
  });
});
