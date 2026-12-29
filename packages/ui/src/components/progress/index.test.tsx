import { describe, test, expect, afterEach } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet, styled } from 'styled-components';
import { customRender } from '@/ui/tests';
import { Progress } from '.';
import classes from './styles.module.scss';

afterEach(() => {
  cleanup();
});

describe('progress', () => {
  test('the classes are those of the SCSS module', () => {
    expect(classes).toEqual({
      root: 'bh-progress',
      'limited-width': 'bh-progress__limited-width',
      line: 'bh-progress__line',
      track: 'bh-progress__track',
      filled: 'bh-progress__filled',
    });
  });

  test('a line with a filled part, the width limited by default', () => {
    const { container } = render(<Progress />);
    const root = container.firstElementChild!;
    const line = root.firstElementChild!;
    const filled = line.firstElementChild as HTMLElement;

    expect(root.getAttribute('class')).toBe(
      'bh-progress bh-progress__limited-width',
    );
    expect(root.childElementCount).toBe(1);
    expect(line.tagName).toBe('DIV');
    expect(line.getAttribute('class')).toBe(
      'bh-progress__line bh-progress__track',
    );
    expect(filled.tagName).toBe('DIV');
    expect(filled.getAttribute('class')).toBe('bh-progress__filled');
    expect(filled.style.width).toBe('50%');
  });

  test('value, min and max set the filled width', () => {
    const { container } = render(
      <Progress
        value={30}
        min={20}
        max={40}
      />,
    );

    expect(
      (container.querySelector('.bh-progress__filled') as HTMLElement).style
        .width,
    ).toBe('50%');
    cleanup();

    const { container: other } = render(<Progress value={25} />);

    expect(
      (other.querySelector('.bh-progress__filled') as HTMLElement).style.width,
    ).toBe('25%');
  });

  test('fullWidth drops the width limit', () => {
    const { container } = render(<Progress fullWidth />);

    expect(container.firstElementChild!.getAttribute('class')).toBe(
      'bh-progress',
    );
  });

  test('skeleton: a Skeleton with the line class and no track', () => {
    const { container } = render(<Progress skeleton />);
    const root = container.firstElementChild!;
    const line = root.firstElementChild!;

    expect(root.childElementCount).toBe(1);
    expect(line).toHaveClass(
      'bh-skeleton',
      'bh-skeleton__rounded',
      'bh-progress__line',
    );
    expect(line).not.toHaveClass('bh-progress__track');
    expect(line.childElementCount).toBe(0);
  });

  test('merges className after its own classes', () => {
    const { container } = render(
      <Progress
        className="custom"
        fullWidth
      />,
    );

    expect(container.firstElementChild!.getAttribute('class')).toBe(
      'bh-progress custom',
    );
  });

  test('a styled() wrapper adds its class, its child selectors still match', () => {
    // Like UploadedFileProgressBar.
    const Wrapped = styled(Progress).attrs({ fullWidth: true })`
      & > div {
        height: 6px;
      }
    `;
    const { container } = customRender(<Wrapped value={70} />);
    const root = container.firstElementChild!;

    expect(root).toHaveClass('bh-progress');
    expect(root).not.toHaveClass('bh-progress__limited-width');
    expect(root.classList.length).toBeGreaterThan(1);
    expect(root.querySelector(':scope > div > div')).toHaveClass(
      'bh-progress__filled',
    );
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(
          <>
            <Progress value={10} />
            <Progress skeleton />
          </>,
        ),
      );

      expect(html).toContain('bh-progress__filled');
      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
