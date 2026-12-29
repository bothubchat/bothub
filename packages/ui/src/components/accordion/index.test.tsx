import React from 'react';
import path from 'path';
import postcss from 'postcss';
import { describe, test, expect, afterEach } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import {
  css,
  ServerStyleSheet,
  styled,
  ThemeProvider,
} from 'styled-components';
import { customRender } from '@/ui/tests';
import { standardDark } from '@/ui/theme';
import {
  Accordion,
  AccordionArrow,
  AccordionBody,
  AccordionBodyContent,
  AccordionHead,
  AccordionLabel,
  AccordionStyled,
  AccordionText,
} from './index';
import classes from './styles.module.scss';

/** The declarations of every rule of the compiled module, by selector. */
const readRules = async (): Promise<Record<string, Record<string, string>>> => {
  const { compileScss } = await import('../../../build/scss');
  const { css: cssText } = await compileScss(
    path.join(__dirname, 'styles.module.scss'),
    path.resolve(__dirname, '../..'),
  );
  const rules: Record<string, Record<string, string>> = {};
  postcss.parse(cssText).walkRules((rule) => {
    rule.walkDecls(({ prop, value }) => {
      rules[rule.selector] = { ...rules[rule.selector], [prop]: value };
    });
  });
  return rules;
};

const getParts = (root: Element) => {
  const [head, body] = Array.from(root.children) as HTMLElement[];
  const [label, arrow] = Array.from(head.children) as HTMLElement[];
  const content = body.firstElementChild as HTMLElement;

  return { root: root as HTMLElement, head, label, arrow, body, content };
};

describe('Accordion', () => {
  afterEach(() => {
    cleanup();
  });

  test('does not pass fullWidth to the DOM', () => {
    const { container } = customRender(
      <Accordion
        label="Question"
        fullWidth
      >
        Answer
      </Accordion>,
    );

    expect(container.querySelector('[fullwidth]')).toBeNull();
  });

  test('toggles with the mouse and the keyboard', () => {
    customRender(<Accordion label="Question">Answer</Accordion>);
    const head = screen.getByRole('button');

    expect(head.getAttribute('aria-expanded')).toBe('false');

    fireEvent.click(head);
    expect(head.getAttribute('aria-expanded')).toBe('true');
    const body = document.getElementById(head.getAttribute('aria-controls')!);
    expect(body?.textContent).toBe('Answer');

    fireEvent.keyDown(head, { key: 'Enter' });
    expect(head.getAttribute('aria-expanded')).toBe('false');
  });

  test('animates the height with grid rows instead of max-height: auto', async () => {
    const rules = await readRules();

    expect(JSON.stringify(rules)).not.toContain('"max-height":"auto"');
    expect(rules['.bh-accordion__body-closed']).toMatchObject({
      'grid-template-rows': '0fr',
      opacity: '0',
    });
    expect(rules['.bh-accordion__body-open']).toMatchObject({
      'grid-template-rows': '1fr',
    });

    const { container } = customRender(
      <Accordion label="Question">Answer</Accordion>,
    );
    expect(getParts(container.firstElementChild!).body).toHaveClass(
      'bh-accordion__body-closed',
    );
  });

  test('keeps the transitions of the open and closed states', async () => {
    const rules = await readRules();

    expect(rules['.bh-accordion__head'].transition).toBe(
      'border-bottom 0.3s, border-radius 0.3s',
    );
    expect(rules['.bh-accordion__arrow'].transition).toBe(
      'transform 0.2s ease-in-out',
    );
    expect(rules['.bh-accordion__body'].transition).toBe(
      'grid-template-rows 0.3s, padding 0.3s, opacity 0.3s',
    );
    // The content stays clipped while the body expands.
    expect(rules['.bh-accordion__content-open'].animation).toBe(
      'bh-accordion__body-clip 0.3s',
    );
    expect(rules['from, to']).toEqual({ overflow: 'hidden' });
  });

  test('the classes are those of the SCSS module', () => {
    expect(classes).toEqual({
      root: 'bh-accordion',
      head: 'bh-accordion__head',
      'head-default': 'bh-accordion__head-default',
      'head-open': 'bh-accordion__head-open',
      label: 'bh-accordion__label',
      arrow: 'bh-accordion__arrow',
      'arrow-open': 'bh-accordion__arrow-open',
      body: 'bh-accordion__body',
      'body-default': 'bh-accordion__body-default',
      'body-open': 'bh-accordion__body-open',
      'body-with-icon-open': 'bh-accordion__body-with-icon-open',
      'body-closed': 'bh-accordion__body-closed',
      'body-clip': 'bh-accordion__body-clip',
      content: 'bh-accordion__content',
      'content-open': 'bh-accordion__content-open',
      'content-closed': 'bh-accordion__content-closed',
      text: 'bh-accordion__text',
      'text-closed': 'bh-accordion__text-closed',
    });
  });

  test('the variant and the open state are classes of the parts', () => {
    const { container } = customRender(
      <>
        <Accordion label="Question">Answer</Accordion>
        <Accordion
          label="Question"
          variant="with-icon"
        >
          Answer
        </Accordion>
      </>,
    );
    const [first, second] = Array.from(container.children)
      .slice(0, 2)
      .map(getParts);
    const text = (parts: ReturnType<typeof getParts>) =>
      parts.content.firstElementChild!;

    expect(first.root.getAttribute('class')).toBe('bh-accordion');
    expect(first.head.getAttribute('class')).toBe(
      'bh-accordion__head bh-accordion__head-default',
    );
    expect(first.label).toHaveClass(
      'bh-typography__body-m-semibold',
      'bh-accordion__label',
    );
    expect(first.arrow).toHaveClass(
      'bh-icon',
      'bh-icon__size-24',
      'bh-accordion__arrow',
    );
    expect(first.arrow).not.toHaveClass('bh-accordion__arrow-open');
    expect(first.body.getAttribute('class')).toBe(
      'bh-accordion__body bh-accordion__body-default bh-accordion__body-closed',
    );
    expect(first.body).toHaveAttribute('inert');
    expect(first.content.getAttribute('class')).toBe(
      'bh-accordion__content bh-accordion__content-closed',
    );
    expect(text(first).tagName).toBe('P');
    expect(text(first)).toHaveClass(
      'bh-typography__body-m-regular',
      'bh-accordion__text',
      'bh-accordion__text-closed',
    );
    expect(second.head.getAttribute('class')).toBe('bh-accordion__head');
    expect(second.body.getAttribute('class')).toBe(
      'bh-accordion__body bh-accordion__body-closed',
    );

    fireEvent.click(first.head);
    fireEvent.click(second.head);

    expect(first.head.getAttribute('class')).toBe(
      'bh-accordion__head bh-accordion__head-default bh-accordion__head-open',
    );
    expect(first.arrow).toHaveClass('bh-accordion__arrow-open');
    expect(first.body.getAttribute('class')).toBe(
      'bh-accordion__body bh-accordion__body-default bh-accordion__body-open',
    );
    expect(first.body).not.toHaveAttribute('inert');
    expect(first.content.getAttribute('class')).toBe(
      'bh-accordion__content bh-accordion__content-open',
    );
    expect(text(first)).not.toHaveClass('bh-accordion__text-closed');
    expect(second.head.getAttribute('class')).toBe(
      'bh-accordion__head bh-accordion__head-open',
    );
    expect(second.body.getAttribute('class')).toBe(
      'bh-accordion__body bh-accordion__body-open bh-accordion__body-with-icon-open',
    );
  });

  test('children that are not a string are rendered as they are', () => {
    customRender(
      <Accordion label={<b data-testid="label">Question</b>}>
        <i data-testid="child" />
      </Accordion>,
    );

    expect(screen.getByTestId('child').parentElement).toHaveClass(
      'bh-accordion__content',
    );
    expect(screen.getByTestId('label').parentElement).toHaveClass(
      'bh-accordion__label',
    );
  });

  test('passes className, style, ref and DOM props to the root', () => {
    const ref = React.createRef<HTMLDivElement>();
    const { container } = customRender(
      <Accordion
        ref={ref}
        label="Question"
        className="custom"
        style={{ opacity: 0.5 }}
        id="accordion"
        data-testid="accordion"
      >
        Answer
      </Accordion>,
    );
    const root = container.firstElementChild as HTMLElement;

    expect(ref.current).toBe(root);
    expect(root.getAttribute('class')).toBe('bh-accordion custom');
    expect(root.style.opacity).toBe('0.5');
    expect(root).toHaveAttribute('id', 'accordion');
    expect(root).toHaveAttribute('data-testid', 'accordion');
  });

  test('a styled() wrapper adds its class and picks the element with `forwardedAs`', () => {
    const Wrapped = styled(Accordion)<{ $active: boolean }>`
      & ${AccordionHead} {
        padding: 8px;
      }
    `;
    const { container } = customRender(
      <Wrapped
        $active
        label="Question"
        forwardedAs="section"
      >
        Answer
      </Wrapped>,
    );
    const root = container.firstElementChild!;

    expect(root.tagName).toBe('SECTION');
    expect(root).toHaveClass('bh-accordion');
    expect(root.classList.length).toBeGreaterThan(1);
    expect(container.querySelector('[as]')).toBeNull();
    expect(container.querySelector('[theme]')).toBeNull();
  });

  test('the selectors of the parts are their classes', () => {
    const rules = css`
      ${AccordionStyled} {
        color: red;
      }
      ${AccordionHead}[aria-expanded='true'] + ${AccordionBody} {
        color: red;
      }
      ${AccordionLabel}, ${AccordionArrow}, ${AccordionBodyContent} {
        color: red;
      }
    `.join('');

    expect(rules).toContain('.bh-accordion {');
    expect(rules).toContain(
      ".bh-accordion__head[aria-expanded='true'] + .bh-accordion__body",
    );
    expect(rules).toContain(
      '.bh-accordion__label, .bh-accordion__arrow, .bh-accordion__content',
    );
  });

  test('the parts build an accordion with the classes of Accordion', () => {
    // Like the client app: an accordion whose open state is kept elsewhere.
    const Box = styled(AccordionStyled)`
      gap: 4px;
    `;
    const render = (open: boolean) =>
      customRender(
        <Box data-testid="box">
          <AccordionHead
            $isDefaultVariant
            $isOpen={open}
            role="button"
          >
            <AccordionLabel>Question</AccordionLabel>
            <AccordionArrow
              $isOpen={open}
              size={16}
            />
          </AccordionHead>
          <AccordionBody
            $isDefaultVariant
            $isOpen={open}
          >
            <AccordionBodyContent $isOpen={open}>
              <AccordionText $isOpen={open}>Answer</AccordionText>
            </AccordionBodyContent>
          </AccordionBody>
        </Box>,
      );

    [false, true].forEach((open) => {
      const { container } = render(open);
      const own = customRender(<Accordion label="Question">Answer</Accordion>);
      if (open) {
        fireEvent.click(own.container.querySelector('[role="button"]')!);
      }
      const parts = getParts(container.firstElementChild!);
      const ownParts = getParts(own.container.firstElementChild!);
      const classList = (element: Element) =>
        Array.from(element.classList).filter((name) => name.startsWith('bh-'));

      expect(parts.root).toHaveAttribute('data-testid', 'box');
      (['root', 'head', 'label', 'arrow', 'body', 'content'] as const).forEach(
        (part) => {
          expect(new Set(classList(parts[part])), part).toEqual(
            new Set(classList(ownParts[part])),
          );
        },
      );
      expect(new Set(classList(parts.content.firstElementChild!))).toEqual(
        new Set(classList(ownParts.content.firstElementChild!)),
      );
      // `size` of AccordionArrow is always 24, as its attrs set it.
      expect(parts.arrow).toHaveAttribute('width', '24');
      expect(parts.head).not.toHaveAttribute('$isOpen');
      cleanup();
    });
  });

  test('renders no styled-components CSS of its own', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(
          // The theme of ArrowDownIcon, without the global styles of the
          // library provider.
          <ThemeProvider theme={standardDark}>
            <Accordion label="Question">Answer</Accordion>
            <Accordion
              label="Question"
              variant="with-icon"
            >
              <span>child</span>
            </Accordion>
          </ThemeProvider>,
        ),
      );

      expect(html).toContain('bh-accordion__head');
      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
