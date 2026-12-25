import React from 'react';
import { describe, test, expect, afterEach } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { css, ServerStyleSheet, styled } from 'styled-components';
import { Breadcrumbs, BreadcrumbsItem } from '.';
import classes from './styles.module.scss';

afterEach(() => {
  cleanup();
});

describe('breadcrumbs', () => {
  test('the classes are those of the SCSS module', () => {
    expect(classes).toEqual({
      root: 'bh-breadcrumbs',
      item: 'bh-breadcrumbs__item',
      link: 'bh-breadcrumbs__link',
      separator: 'bh-breadcrumbs__separator',
    });
  });

  test('a separator between every two items', () => {
    const { container } = render(
      <Breadcrumbs className="custom">
        <BreadcrumbsItem
          component="a"
          href="/main"
        >
          Main
        </BreadcrumbsItem>
        <BreadcrumbsItem
          component="a"
          href="/models"
        >
          Models
        </BreadcrumbsItem>
        <BreadcrumbsItem>Model</BreadcrumbsItem>
      </Breadcrumbs>,
    );
    const root = container.firstElementChild!;
    const children = Array.from(root.children);

    expect(root.className).toBe('bh-breadcrumbs custom');
    expect(children.map((child) => child.textContent)).toEqual([
      'Main',
      '/',
      'Models',
      '/',
      'Model',
    ]);
    [children[1], children[3]].forEach((separator) => {
      expect(separator.tagName).toBe('P');
      expect(separator).toHaveClass(
        'bh-typography',
        'bh-typography__body-m-regular',
        'bh-breadcrumbs__separator',
      );
    });
  });

  test('one item has no separator', () => {
    const { container } = render(
      <Breadcrumbs>
        <BreadcrumbsItem>Main</BreadcrumbsItem>
      </Breadcrumbs>,
    );

    expect(container.firstElementChild!.children).toHaveLength(1);
  });

  test('an item is a Typography, a link only when rendered as an anchor', () => {
    const Custom: React.FC<{ className?: string; children?: string }> = (
      props,
    ) => (
      <em
        data-testid="custom"
        {...props}
      />
    );
    const { getByText, getByTestId } = render(
      <>
        <BreadcrumbsItem
          component="a"
          href="/main"
        >
          link
        </BreadcrumbsItem>
        <BreadcrumbsItem variant="h1">text</BreadcrumbsItem>
        <BreadcrumbsItem component={Custom as React.FC}>custom</BreadcrumbsItem>
      </>,
    );

    expect(getByText('link').tagName).toBe('A');
    expect(getByText('link')).toHaveAttribute('href', '/main');
    expect(getByText('link')).toHaveClass(
      'bh-typography__body-m-regular',
      'bh-breadcrumbs__item',
      'bh-breadcrumbs__link',
    );
    // The variant is fixed, as before.
    expect(getByText('text').tagName).toBe('SPAN');
    expect(getByText('text')).toHaveClass(
      'bh-typography__body-m-regular',
      'bh-breadcrumbs__item',
    );
    expect(getByText('text')).not.toHaveClass(
      'bh-typography__h1',
      'bh-breadcrumbs__link',
    );
    expect(getByTestId('custom')).toHaveClass('bh-breadcrumbs__item');
    expect(getByTestId('custom')).not.toHaveClass('bh-breadcrumbs__link');
  });

  test('passes className, style, ref and DOM props of an item through', () => {
    const ref = React.createRef<HTMLSpanElement>();
    const { getByText } = render(
      <BreadcrumbsItem
        ref={ref}
        className="custom"
        style={{ color: 'red' }}
        id="item"
      >
        text
      </BreadcrumbsItem>,
    );
    const element = getByText('text');

    expect(ref.current).toBe(element);
    expect(element).toHaveClass('custom', 'bh-breadcrumbs__item');
    expect(element.style.color).toBe('red');
    expect(element).toHaveAttribute('id', 'item');
  });

  test('the BreadcrumbsItem selector is the item class', () => {
    expect(
      css`
        ${BreadcrumbsItem} {
          color: red;
        }
      `.join(''),
    ).toContain('.bh-breadcrumbs__item');
  });

  test('styled() wrappers of Breadcrumbs and of an item keep the classes', () => {
    const WrappedBreadcrumbs = styled(Breadcrumbs)`
      gap: 12px;
    `;
    const WrappedItem = styled(BreadcrumbsItem)`
      color: red;
    `;
    const AnchorItem = styled(BreadcrumbsItem).attrs({ component: 'a' })``;
    const { container, getByText } = render(
      <WrappedBreadcrumbs>
        <WrappedItem>wrapped</WrappedItem>
        <AnchorItem href="/main">attrs</AnchorItem>
      </WrappedBreadcrumbs>,
    );

    expect(container.firstElementChild).toHaveClass('bh-breadcrumbs');
    expect(container.firstElementChild!.classList.length).toBeGreaterThan(1);
    expect(getByText('wrapped')).toHaveClass(
      'bh-typography__body-m-regular',
      'bh-breadcrumbs__item',
    );
    expect(getByText('attrs').tagName).toBe('A');
    expect(getByText('attrs')).toHaveClass('bh-breadcrumbs__link');
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(
          <Breadcrumbs>
            <BreadcrumbsItem
              component="a"
              href="/main"
            >
              Main
            </BreadcrumbsItem>
            <BreadcrumbsItem>Model</BreadcrumbsItem>
          </Breadcrumbs>,
        ),
      );

      expect(html).toContain('bh-breadcrumbs__separator');
      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
