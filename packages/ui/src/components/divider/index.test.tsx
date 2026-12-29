import { describe, test, expect, afterEach } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet } from 'styled-components';
import { Typography } from '@/ui/components/typography';
import { Divider } from '.';
import classes from './styles.module.scss';

afterEach(() => {
  cleanup();
});

describe('divider', () => {
  test('a line without children', () => {
    const { container } = render(
      <Divider
        className="custom"
        style={{ height: 3 }}
      />,
    );
    const line = container.firstElementChild as HTMLElement;

    expect(container.childElementCount).toBe(1);
    expect(line).toHaveClass('bh-divider', 'custom');
    expect(line.style.height).toBe('3px');
  });

  test('lines on both sides of the children, both get the props', () => {
    const { container, getByText } = render(
      <Divider className="custom">
        <span>or</span>
      </Divider>,
    );
    const wrapper = container.firstElementChild!;

    expect(wrapper).toHaveClass('bh-divider__container');
    expect(wrapper.children).toHaveLength(3);
    expect(wrapper.children[0]).toHaveClass('bh-divider', 'custom');
    expect(wrapper.children[2]).toHaveClass('bh-divider', 'custom');
    expect(getByText('or').parentElement).toBe(wrapper);
  });

  test('the classes are those of the SCSS module', () => {
    expect(classes).toEqual({
      root: 'bh-divider',
      container: 'bh-divider__container',
    });
  });

  test('colors a Typography child, whose CSS comes first', () => {
    const { getByText } = render(
      <Divider>
        <Typography variant="body-s-regular">or</Typography>
      </Divider>,
    );

    expect(getComputedStyle(getByText('or')).color).toBe(
      'var(--bothub-colors-gray-scale-gray1)',
    );
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      renderToString(sheet.collectStyles(<Divider>text</Divider>));

      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
