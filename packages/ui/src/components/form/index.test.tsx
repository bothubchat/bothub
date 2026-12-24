import React from 'react';
import { describe, test, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet, styled } from 'styled-components';
import { Form, FormButtons, FormText } from '.';
import classes from './styles.module.scss';

afterEach(() => {
  cleanup();
});

describe('form', () => {
  test('the classes are those of the SCSS module', () => {
    expect(classes).toEqual({
      root: 'bh-form',
      text: 'bh-form__text',
      buttons: 'bh-form__buttons',
    });
  });

  test('a form with its text and buttons', () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    const { container, getByText } = render(
      <Form onSubmit={onSubmit}>
        <FormText>text</FormText>
        <FormButtons>
          <button type="submit">submit</button>
        </FormButtons>
      </Form>,
    );
    const form = container.firstElementChild!;

    fireEvent.click(getByText('submit'));

    expect(form.tagName).toBe('FORM');
    expect(form.className).toBe('bh-form');
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(getByText('submit').parentElement!.className).toBe(
      'bh-form__buttons',
    );
  });

  test('FormText is always a body-m-medium paragraph, like its attrs', () => {
    const { getByText } = render(
      <>
        <FormText>default</FormText>
        {/* Overridden, as by the attrs of the styled component. */}
        <FormText
          variant="h1"
          component="span"
        >
          overridden
        </FormText>
      </>,
    );

    [getByText('default'), getByText('overridden')].forEach((element) => {
      expect(element.tagName).toBe('P');
      expect(element).toHaveClass(
        'bh-typography',
        'bh-typography__body-m-medium',
        'bh-form__text',
      );
      expect(element).not.toHaveClass('bh-typography__h1');
    });
  });

  test('pass className, style, ref, `as` and DOM props through', () => {
    const formRef = React.createRef<HTMLFormElement>();
    const textRef = React.createRef<HTMLSpanElement>();
    const buttonsRef = React.createRef<HTMLDivElement>();
    const { container } = render(
      <>
        <Form
          ref={formRef}
          className="form"
          style={{ gap: 4 }}
          id="form"
        >
          <FormText
            ref={textRef}
            className="text"
            style={{ color: 'red' }}
          >
            text
          </FormText>
          <FormButtons
            ref={buttonsRef}
            className="buttons"
            data-test="value"
          />
        </Form>
        <Form as="div" />
        <FormButtons as="span" />
      </>,
    );
    const [form, div, span] = Array.from(container.children) as HTMLElement[];
    const [text, buttons] = Array.from(form.children) as HTMLElement[];

    expect(formRef.current).toBe(form);
    expect(form.className).toBe('bh-form form');
    expect(form.style.gap).toBe('4px');
    expect(form).toHaveAttribute('id', 'form');
    expect(textRef.current).toBe(text);
    expect(text.className.endsWith('bh-form__text text')).toBe(true);
    expect(text.style.color).toBe('red');
    expect(buttonsRef.current).toBe(buttons);
    expect(buttons.className).toBe('bh-form__buttons buttons');
    expect(buttons).toHaveAttribute('data-test', 'value');
    expect(div.tagName).toBe('DIV');
    expect(div.className).toBe('bh-form');
    expect(span.tagName).toBe('SPAN');
    expect(span.className).toBe('bh-form__buttons');
  });

  test('styled() wrappers add their classes', () => {
    const WrappedForm = styled(Form)`
      gap: 4px;
    `;
    const WrappedText = styled(FormText)`
      color: red;
    `;
    const { container } = render(
      <WrappedForm forwardedAs="section">
        <WrappedText forwardedAs="h1">text</WrappedText>
      </WrappedForm>,
    );
    const form = container.firstElementChild!;
    const text = form.firstElementChild!;

    expect(form.tagName).toBe('SECTION');
    expect(form).not.toHaveAttribute('as');
    expect(form).toHaveClass('bh-form');
    expect(form.classList.length).toBeGreaterThan(1);
    // Typography renders `component`, so `forwardedAs` doesn't change it.
    expect(text.tagName).toBe('P');
    expect(text).not.toHaveAttribute('as');
    expect(text).toHaveClass('bh-form__text');
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      renderToString(
        sheet.collectStyles(
          <Form>
            <FormText>text</FormText>
            <FormButtons />
          </Form>,
        ),
      );

      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
