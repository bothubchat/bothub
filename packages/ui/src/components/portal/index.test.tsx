import React from 'react';
import { describe, test, expect, afterEach } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet, styled } from 'styled-components';
import { ThemeProvider, standardDark, standardLight } from '@/ui/theme';
import { Portal, PortalElement, portalClassName, portalId } from '.';
import classes from './styles.module.scss';

afterEach(() => {
  cleanup();
});

describe('portal', () => {
  test('the classes are those of the SCSS module', () => {
    expect(classes).toEqual({ root: 'bh-portal' });
    expect(portalClassName).toBe('bh-portal');
    expect(portalId).toBe('bothub_portal');
  });

  test('PortalElement is a div with the id and the class', () => {
    const { container } = render(<PortalElement />);
    const element = container.firstElementChild!;

    expect(element.tagName).toBe('DIV');
    expect(element.id).toBe('bothub_portal');
    expect(element.className).toBe('bh-portal');
  });

  test('PortalElement passes className, style, ref and DOM props, but not the id', () => {
    const ref = React.createRef<HTMLDivElement>();
    const { container } = render(
      <PortalElement
        ref={ref}
        id="other"
        className="custom"
        style={{ zIndex: 3 }}
        data-test="value"
      >
        child
      </PortalElement>,
    );
    const element = container.firstElementChild as HTMLElement;

    expect(ref.current).toBe(element);
    // `attrs({ id })` of the styled component overrode a given id too.
    expect(element.id).toBe('bothub_portal');
    expect(element.className).toBe('bh-portal custom');
    expect(element.style.zIndex).toBe('3');
    expect(element).toHaveAttribute('data-test', 'value');
    expect(element.textContent).toBe('child');
  });

  test('a styled() wrapper adds its class, `forwardedAs` picks the element', () => {
    const Wrapped = styled(PortalElement)`
      left: auto;
    `;
    const { container } = render(
      <>
        <Wrapped />
        <Wrapped forwardedAs="section" />
      </>,
    );
    const [div, section] = Array.from(container.children);

    expect(div.tagName).toBe('DIV');
    expect(div).toHaveClass('bh-portal');
    expect(div.classList.length).toBeGreaterThan(1);
    expect(section.tagName).toBe('SECTION');
    expect(section).toHaveClass('bh-portal');
    expect(section.id).toBe('bothub_portal');
    expect(section).not.toHaveAttribute('forwardedAs');
  });

  test('Portal renders into the first PortalElement', () => {
    render(
      <>
        <div data-testid="first">
          <PortalElement />
        </div>
        <div data-testid="second">
          <PortalElement />
        </div>
      </>,
    );
    render(<Portal>in portal</Portal>);

    const [first, second] = Array.from(
      document.querySelectorAll(`.${portalClassName}`),
    );
    expect(first.textContent).toBe('in portal');
    expect(second.textContent).toBe('');
  });

  test('Portal renders into a #bothub_portal the app rendered itself', () => {
    const target = document.createElement('div');
    target.id = portalId;
    document.body.appendChild(target);
    try {
      render(<Portal>in portal</Portal>);

      expect(target.textContent).toBe('in portal');
    } finally {
      target.remove();
    }
  });

  test('Portal finds a PortalElement mounted later in the same commit', () => {
    render(
      <>
        <Portal>in portal</Portal>
        <PortalElement />
      </>,
    );

    expect(document.querySelector(`.${portalClassName}`)?.textContent).toBe(
      'in portal',
    );
  });

  test('Portal renders into `element`, and nothing with `element={null}`', () => {
    const target = document.createElement('div');
    document.body.appendChild(target);
    try {
      render(
        <>
          <PortalElement />
          <Portal element={target}>into element</Portal>
          <Portal element={null}>nowhere</Portal>
        </>,
      );

      expect(target.textContent).toBe('into element');
      expect(document.body.textContent).not.toContain('nowhere');
      expect(document.querySelector(`.${portalClassName}`)?.textContent).toBe(
        '',
      );
    } finally {
      target.remove();
    }
  });

  test('inside a nested ThemeProvider the children get its variables', () => {
    const gray2 = '--bothub-colors-gray-scale-gray2';
    const { container } = render(
      <ThemeProvider>
        <PortalElement />
        <Portal>
          <span data-testid="root" />
        </Portal>
        <ThemeProvider mode="light">
          <Portal>
            <span data-testid="light" />
          </Portal>
          <ThemeProvider mode="dark">
            <Portal>
              <span data-testid="dark-again" />
            </Portal>
          </ThemeProvider>
        </ThemeProvider>
      </ThemeProvider>,
    );
    const portal = container.querySelector(`#${portalId}`)!;
    const wrapperOf = (testId: string) =>
      portal.querySelector(`[data-testid="${testId}"]`)!.parentElement!;

    // Under the root: no wrapper, the variables of :root.
    expect(wrapperOf('root')).toBe(portal);
    // Under a nested provider: a display: contents wrapper with the variables
    // it changes, like the provider's own wrapper.
    const light = wrapperOf('light');
    expect(light.getAttribute('data-bothub-theme')).toBe('');
    expect(light.style.display).toBe('contents');
    expect(light.style.getPropertyValue(gray2)).toBe(
      standardLight.colors.grayScale.gray2,
    );
    // Two levels down: what differs from the root, so the root's value again.
    expect(wrapperOf('dark-again').style.getPropertyValue(gray2)).toBe(
      standardDark.colors.grayScale.gray2,
    );
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(
          <>
            <PortalElement />
            <Portal>in portal</Portal>
          </>,
        ),
      );

      expect(html).toBe('<div id="bothub_portal" class="bh-portal"></div>');
      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
