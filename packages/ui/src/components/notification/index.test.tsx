import path from 'path';
import postcss from 'postcss';
import { describe, test, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { css, ServerStyleSheet, styled } from 'styled-components';
import { customRender, TestProvider } from '@/ui/tests';
import {
  Notification,
  NotificationText,
  Notifications,
  NotificationVariant,
} from './index';
import classes from './styles.module.scss';
import listClasses from './list/styles.module.scss';

// jsdom doesn't get the styles injected, so read the compiled module instead
const readCss = async (): Promise<string> => {
  // eslint-disable-next-line import/no-relative-packages
  const { compileScss } = await import('../../../build/scss');
  const { css: cssText } = await compileScss(
    path.join(__dirname, 'styles.module.scss'),
    path.resolve(__dirname, '../..'),
  );
  return cssText;
};

// jsdom has no AnimationEvent, so React listens to the prefixed event
const endAnimation = (element: HTMLElement) => {
  fireEvent.animationEnd(element);
  fireEvent(element, new Event('webkitAnimationEnd', { bubbles: true }));
};

const getProgressBar = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('[style*="animation-duration"]');

describe('Notification', () => {
  afterEach(() => {
    cleanup();
  });

  test('does not render "0" when autoClose is 0', () => {
    const { container } = customRender(
      <Notification
        title="Saved"
        autoClose={0}
      />,
    );

    expect(container.textContent).toBe('Saved');
    expect(getProgressBar(container)).toBeNull();
  });

  test('closes when the progress animation ends', async () => {
    const onClose = vi.fn();
    const { container } = customRender(
      <Notification
        title="Saved"
        notificationId="saved"
        autoClose={3000}
        onClose={onClose}
      />,
    );

    const bar = getProgressBar(container)!;
    expect(bar.style.animationDuration).toBe('3000ms');

    endAnimation(bar);
    await waitFor(() => expect(onClose).toHaveBeenCalledWith('saved'));
    expect(screen.queryByText('Saved')).toBeNull();
  });

  test('animates the progress with a transform that pauses on hover', async () => {
    const { container } = customRender(
      <Notification
        title="Saved"
        autoClose={3000}
      />,
    );
    const bar = getProgressBar(container)!;
    const root = postcss.parse(await readCss());
    const keyframes: string[] = [];
    root.walkAtRules('keyframes', (rule) => {
      rule.walkDecls((decl) => {
        keyframes.push(`${rule.params} ${decl.prop}: ${decl.value}`);
      });
    });
    const paused: string[] = [];
    root.walkDecls('animation-play-state', (decl) => {
      paused.push(`${(decl.parent as postcss.Rule).selector} ${decl.value}`);
    });
    const progress: Record<string, string> = {};
    root.walkRules('.bh-notification__progress', (rule) => {
      rule.walkDecls((decl) => {
        progress[decl.prop] = decl.value;
      });
    });

    expect(bar.getAttribute('class')).toBe('bh-notification__progress');
    // Only the duration is inline: the animation itself is in the module.
    expect(bar.getAttribute('style')).toBe('animation-duration: 3000ms;');
    expect(keyframes).toEqual([
      'bh-notification__fill transform: scaleX(0)',
      'bh-notification__fill transform: scaleX(1)',
    ]);
    expect(progress).toMatchObject({
      transform: 'scaleX(0)',
      'animation-name': 'bh-notification__fill',
      'animation-fill-mode': 'forwards',
    });
    expect(paused).toEqual([
      '.bh-notification:hover .bh-notification__progress paused',
    ]);
  });

  test('renders the classes of the SCSS module', () => {
    expect(Object.keys(classes)).toEqual([
      'root',
      'info',
      'loading',
      'warn',
      'error',
      'success',
      'content',
      'content-text',
      'left',
      'left-text',
      'right',
      'info-block',
      'title',
      'text',
      'progress',
      'fill',
      'progress-warn',
      'progress-error',
      'progress-success',
    ]);

    const { container } = customRender(
      <Notification
        className="custom"
        title="Saved"
        closeAriaLabel="Close"
      >
        Text
      </Notification>,
    );
    const root = container.firstElementChild as HTMLElement;
    const content = root.lastElementChild as HTMLElement;
    const [left, right] = Array.from(content.children);

    expect(root.getAttribute('class')).toBe(
      'bh-notification bh-notification__info custom',
    );
    expect(root.firstElementChild).toHaveClass('bh-notification__progress');
    expect(content.getAttribute('class')).toBe(
      'bh-notification__content bh-notification__content-text',
    );
    expect(left.getAttribute('class')).toBe(
      'bh-notification__left bh-notification__left-text',
    );
    expect(left.lastElementChild).toHaveClass('bh-notification__info-block');
    expect(right).toHaveClass('bh-notification__right');
    expect(screen.getByLabelText('Close')).toHaveClass(
      'bh-button',
      'bh-button__text',
    );
    expect(screen.getByText('Saved').tagName).toBe('H3');
    expect(screen.getByText('Saved')).toHaveClass(
      'bh-typography__body-m-semibold',
      'bh-notification__title',
    );
    expect(screen.getByText('Text').tagName).toBe('P');
    expect(screen.getByText('Text')).toHaveClass(
      'bh-typography__body-m-regular',
      'bh-notification__text',
    );
  });

  test('the variant is a class of the notification and its progress bar', () => {
    (
      ['info', 'warn', 'error', 'success', 'loading'] as NotificationVariant[]
    ).forEach((variant) => {
      const { container } = customRender(
        <Notification
          variant={variant}
          title="Saved"
        />,
      );
      const root = container.firstElementChild as HTMLElement;

      expect(root.getAttribute('class')).toBe(
        `bh-notification bh-notification__${variant}`,
      );
      expect(getProgressBar(container)!.getAttribute('class')).toBe(
        ['warn', 'error', 'success'].includes(variant)
          ? `bh-notification__progress bh-notification__progress-${variant}`
          : 'bh-notification__progress',
      );
      // Without a text the content is centered.
      expect(root.lastElementChild?.getAttribute('class')).toBe(
        'bh-notification__content',
      );
      cleanup();
    });
  });

  test('a node child is rendered as it is, NotificationText selects the text', () => {
    customRender(
      <Notification title="Saved">
        <NotificationText>Node</NotificationText>
      </Notification>,
    );

    expect(screen.getByText('Node').tagName).toBe('P');
    expect(screen.getByText('Node')).toHaveClass(
      'bh-typography__body-m-regular',
      'bh-notification__text',
    );
    expect(
      css`
        ${NotificationText} {
          color: red;
        }
      `.join(''),
    ).toContain('.bh-notification__text');
  });

  test('a styled() wrapper styles the notification', () => {
    const Wrapped = styled(Notification)`
      max-width: 420px;
    `;
    const { container } = customRender(<Wrapped title="Saved" />);
    const root = container.firstElementChild as HTMLElement;

    expect(root).toHaveClass('bh-notification');
    expect(root.classList.length).toBeGreaterThan(2);
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(
          <TestProvider>
            <Notification
              variant="warn"
              title="Saved"
              autoClose={3000}
            >
              Text
            </Notification>
          </TestProvider>,
        ),
      );

      expect(html).toContain('bh-notification__progress-warn');
      expect(sheet.getStyleTags()).not.toMatch(/scaleX|line-clamp|335px/);
    } finally {
      sheet.seal();
    }
  });

  test('the list renders the classes of its module into the portal', async () => {
    expect(listClasses).toEqual({
      root: 'bh-notification-list',
      items: 'bh-notification-list__items',
    });

    customRender(
      <Notifications
        className="custom"
        aria-label="Notifications"
      >
        <Notification title="Saved" />
      </Notifications>,
    );
    const status = await screen.findByRole('status');

    expect(status).toHaveClass('bh-notification-list__items');
    expect(status.parentElement?.getAttribute('class')).toBe(
      'bh-notification-list custom',
    );
    expect(status.parentElement).toHaveAttribute('aria-label', 'Notifications');
    expect(status.parentElement?.parentElement).toHaveClass('bh-portal');
  });

  test('reports closing inside the list once, after the animation', async () => {
    const onClose = vi.fn();
    customRender(
      <Notifications>
        <Notification
          title="Saved"
          notificationId="saved"
          autoClose={false}
          closeAriaLabel="Close"
          onClose={onClose}
        />
      </Notifications>,
    );

    fireEvent.click(await screen.findByLabelText('Close'));
    expect(onClose).not.toHaveBeenCalled();

    await waitFor(() => expect(onClose).toHaveBeenCalledWith('saved'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('announces notifications in the list', async () => {
    customRender(
      <Notifications>
        <Notification title="Saved" />
      </Notifications>,
    );

    const status = await screen.findByRole('status');
    expect(status.getAttribute('aria-live')).toBe('polite');
    expect(status.textContent).toContain('Saved');
  });
});
