import React from 'react';
import { describe, test, expect, afterEach } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet, styled } from 'styled-components';
import { Section } from '.';
import { sectionProperties } from './properties';
import classes from './styles.module.scss';

afterEach(() => {
  cleanup();
});

const renderSection = (element: React.ReactElement) => {
  const { container } = render(element);

  return container.firstElementChild as HTMLElement;
};

describe('section', () => {
  test('the classes are those of the SCSS module', () => {
    expect(classes).toEqual({
      root: 'bh-section',
      'bg-lines': 'bh-section__bg-lines',
      bg: 'bh-section__bg',
      'full-height': 'bh-section__full-height',
      content: 'bh-section__content',
      'content-full-height': 'bh-section__content-full-height',
      'container-full-height': 'bh-section__container-full-height',
    });
  });

  test('a section with the children in a Container', () => {
    const section = renderSection(
      <Section>
        <span>child</span>
      </Section>,
    );
    const container = section.firstElementChild!;

    expect(section.tagName).toBe('SECTION');
    expect(section.className).toBe('bh-section');
    expect(section).not.toHaveAttribute('style');
    expect(section.childElementCount).toBe(1);
    expect(container.className).toBe('bh-container');
    expect(container.firstElementChild!.tagName).toBe('SPAN');
  });

  test('disableContainer renders the children directly', () => {
    const section = renderSection(
      <Section disableContainer>
        <span>child</span>
      </Section>,
    );

    expect(section.firstElementChild!.tagName).toBe('SPAN');
  });

  test('bg goes before the children, which get a positioned wrapper', () => {
    const section = renderSection(
      <Section bg={<i data-testid="bg" />}>
        <span>child</span>
      </Section>,
    );
    const [bg, content] = Array.from(section.children);

    expect(section.className).toBe('bh-section bh-section__bg');
    expect(bg.tagName).toBe('I');
    expect(content.className).toBe('bh-section__content');
    expect(content.firstElementChild).toHaveClass('bh-container');
  });

  test('bgLines sets the image through a custom property', () => {
    const section = renderSection(
      <Section
        bgLines
        style={{ color: 'red' }}
      />,
    );

    expect(section.className).toBe('bh-section bh-section__bg-lines');
    expect(section.style.getPropertyValue(sectionProperties.bgLines)).toMatch(
      /^url\(".+"\)$/,
    );
    expect(section.style.color).toBe('red');
  });

  test('fullHeight: the section, the wrapper and the Container', () => {
    const section = renderSection(
      <Section
        fullHeight
        bg={<i />}
      >
        child
      </Section>,
    );
    const content = section.children[1];

    expect(section.className).toBe(
      'bh-section bh-section__bg bh-section__full-height',
    );
    expect(content.className).toBe(
      'bh-section__content bh-section__content-full-height',
    );
    expect(content.firstElementChild!.className).toBe(
      'bh-container bh-section__container-full-height',
    );
  });

  test('passes className, ref and DOM props through', () => {
    const ref = React.createRef<HTMLDivElement>();
    const section = renderSection(
      <Section
        ref={ref}
        className="custom"
        id="id"
        data-test="value"
      />,
    );

    expect(ref.current).toBe(section);
    expect(section.className).toBe('bh-section custom');
    expect(section).toHaveAttribute('id', 'id');
    expect(section).toHaveAttribute('data-test', 'value');
  });

  test('a styled() wrapper adds its class, `forwardedAs` picks the element', () => {
    const Wrapped = styled(Section)`
      padding: 24px 0px;
    `;
    const section = renderSection(
      <Wrapped
        forwardedAs="div"
        bgLines
      />,
    );

    expect(section.tagName).toBe('DIV');
    expect(section).not.toHaveAttribute('as');
    expect(section).toHaveClass('bh-section', 'bh-section__bg-lines');
    expect(section.classList.length).toBeGreaterThan(2);
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      renderToString(
        sheet.collectStyles(
          <Section
            bg={<i />}
            bgLines
            fullHeight
          >
            text
          </Section>,
        ),
      );

      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
