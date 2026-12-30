import React from 'react';
import { describe, test, expect, afterEach } from 'vitest';
import { cleanup, render } from '@testing-library/react';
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
    // The variant is fixed.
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
});
