import path from 'path';
import postcss from 'postcss';
import { createRef } from 'react';
import { describe, test, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ServerStyleSheet, styled } from 'styled-components';
import { customRender } from '@/ui/tests';
import { Skeleton } from '@/ui/components/skeleton';
import { CopyIcon } from '@/ui/icons/copy';
import { Gpt4Icon } from '@/ui/icons/gpt-4';
import { scaleValue } from '@/ui/styles/scale/static';
import { Avatar } from './index';
import classes from './styles.module.scss';

const getSize = (element: Element) =>
  (element as HTMLElement).style.getPropertyValue('--bothub-avatar-size');

describe('Avatar', () => {
  afterEach(() => {
    cleanup();
  });

  test('renders the image as an <img> with alt', () => {
    const { container } = customRender(
      <Avatar
        src="https://example.com/avatar.png"
        alt="User"
        size={32}
      />,
    );

    expect(container.querySelector('object')).toBeNull();

    const img = container.querySelector('img')!;
    expect(img.getAttribute('src')).toBe('https://example.com/avatar.png');
    expect(img.getAttribute('alt')).toBe('User');
    expect(img.getAttribute('width')).toBe('32');
  });

  test('falls back to the placeholder when the image fails', () => {
    const { container } = customRender(
      <Avatar src="https://example.com/broken.png" />,
    );

    fireEvent.error(container.querySelector('img')!);

    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('svg')).not.toBeNull();
  });

  test('passes the image attributes to the <img>, not the wrapper', () => {
    const { container } = customRender(
      <Avatar
        src="https://example.com/avatar.png"
        srcSet="https://example.com/avatar@2x.png 2x"
        loading="lazy"
        decoding="async"
        fetchPriority="low"
        crossOrigin="anonymous"
        referrerPolicy="no-referrer"
        data-testid="avatar"
      />,
    );

    const img = container.querySelector('img')!;
    expect(img.getAttribute('loading')).toBe('lazy');
    expect(img.getAttribute('decoding')).toBe('async');
    expect(img.getAttribute('fetchpriority')).toBe('low');
    expect(img.getAttribute('crossorigin')).toBe('anonymous');
    expect(img.getAttribute('referrerpolicy')).toBe('no-referrer');
    expect(img.getAttribute('srcset')).toBe(
      'https://example.com/avatar@2x.png 2x',
    );

    const wrapper = container.querySelector('[data-testid="avatar"]')!;
    expect(wrapper.tagName).toBe('SPAN');
    for (const attribute of [
      'loading',
      'decoding',
      'fetchpriority',
      'crossorigin',
      'referrerpolicy',
      'srcset',
    ]) {
      expect(wrapper.hasAttribute(attribute)).toBe(false);
    }
  });

  test('leaves loading and decoding to the browser by default', () => {
    const { container } = customRender(
      <Avatar src="https://example.com/avatar.png" />,
    );

    const img = container.querySelector('img')!;
    expect(img.hasAttribute('loading')).toBe(false);
    expect(img.hasAttribute('decoding')).toBe(false);
    expect(img.hasAttribute('fetchpriority')).toBe(false);
  });

  test('calls onError when the image fails', () => {
    const onError = vi.fn();
    const { container } = customRender(
      <Avatar
        src="https://example.com/broken.png"
        onError={onError}
      />,
    );

    fireEvent.error(container.querySelector('img')!);

    expect(onError).toHaveBeenCalledTimes(1);
  });

  test('the classes are those of the SCSS module', () => {
    expect(classes).toMatchObject({
      root: 'bh-avatar',
      rounded: 'bh-avatar__rounded',
      image: 'bh-avatar__image',
      background: 'bh-avatar__background',
      'size-40': 'bh-avatar__size-40',
    });
  });

  test('a common size is a class that sets the scaled size', async () => {
    const { compileScss } = await import('../../../build/scss');
    const { css } = await compileScss(
      path.join(__dirname, 'styles.module.scss'),
      path.resolve(__dirname, '../..'),
    );
    const sizes: Record<string, string> = {};
    postcss.parse(css).walkRules(/__size-/, (rule) => {
      rule.walkDecls('--bothub-avatar-size', ({ value }) => {
        sizes[rule.selector] = value;
      });
    });

    expect(Object.keys(sizes).length).toBeGreaterThan(10);
    Object.entries(sizes).forEach(([selector, value]) => {
      const size = selector.replace('.bh-avatar__size-', '');
      expect(value, selector).toBe(scaleValue('width', `${size}px`));
    });
  });

  test('an image or the placeholder is round, an element child is not', () => {
    const { container } = customRender(
      <>
        <Avatar src="https://example.com/avatar.png" />
        <Avatar />
        <Avatar variant="bot" />
        <Avatar>
          <Gpt4Icon />
        </Avatar>
        <Avatar src="https://example.com/avatar.png">
          <Gpt4Icon />
        </Avatar>
      </>,
    );
    const [image, placeholder, bot, icon, iconWithSrc] = [
      ...container.children,
    ];

    expect(image.getAttribute('class')).toBe(
      'bh-avatar bh-avatar__rounded bh-avatar__size-40',
    );
    expect(image.firstElementChild).toHaveClass('bh-avatar__image');
    expect(placeholder.getAttribute('class')).toBe(
      'bh-avatar bh-avatar__rounded bh-avatar__size-40',
    );
    expect(placeholder.firstElementChild).toHaveClass('bh-avatar__background');
    expect(bot.firstElementChild?.tagName).toBe('IMG');
    expect(icon.getAttribute('class')).toBe('bh-avatar bh-avatar__size-40');
    expect(icon.firstElementChild).toHaveClass('bh-avatar__background');
    expect(iconWithSrc.getAttribute('class')).toBe(
      'bh-avatar bh-avatar__size-40',
    );
    expect(iconWithSrc.firstElementChild?.tagName).toBe('svg');
  });

  test('a common size is a class, others a scaled custom property; the icons follow it', () => {
    const { container } = customRender(
      <>
        <Avatar size={32} />
        <Avatar size={24}>
          <Gpt4Icon />
        </Avatar>
        <Avatar size={30} />
      </>,
    );
    const [placeholder, icon, uncommon] = [...container.children];

    expect(placeholder).toHaveClass('bh-avatar__size-32');
    expect(getSize(placeholder)).toBe('');
    expect(icon).toHaveClass('bh-avatar__size-24');
    expect(getSize(uncommon)).toBe(
      'calc((1 + var(--bothub-ui-scale-on, 0) * (var(--bothub-scale, 1) - 1)) * 30px)',
    );
    expect(uncommon.className).toBe('bh-avatar bh-avatar__rounded');
    // The placeholder icon is half the size, an icon child the whole size.
    expect(placeholder.querySelector('svg')).toHaveClass('bh-icon__size-16');
    expect(icon.querySelector('svg')).toHaveClass('bh-icon__size-24');
  });

  test('a skeleton child is a round skeleton of 40px', () => {
    const { container } = customRender(
      <>
        <Avatar size={64}>
          <Skeleton />
        </Avatar>
        <Avatar src="https://example.com/avatar.png">
          <Skeleton />
        </Avatar>
      </>,
    );
    const [placeholder, image] = [...container.children];

    for (const skeleton of [
      placeholder.querySelector('.bh-skeleton')!,
      image.querySelector('.bh-skeleton')!,
    ]) {
      expect(skeleton).toHaveClass('bh-skeleton__circular');
      expect(
        (skeleton as HTMLElement).style.getPropertyValue(
          '--bothub-skeleton-width',
        ),
      ).toBe('40px');
    }
    expect(placeholder.firstElementChild).toHaveClass('bh-avatar__background');
    expect(image.querySelector('img')).toBeNull();
  });

  test('passes className, style, DOM props and ref to the wrapper', () => {
    // Typed as the ref of an <img> (AvatarProps), it has always reached the
    // wrapper.
    const ref = createRef<HTMLImageElement>();
    const { container } = customRender(
      <Avatar
        {...{ ref }}
        className="custom"
        style={{ opacity: 0.5 }}
        id="avatar"
        alt="User"
        size={20}
      />,
    );
    const wrapper = container.firstElementChild as HTMLElement;

    expect(wrapper).toHaveClass('bh-avatar', 'bh-avatar__rounded', 'custom');
    expect(wrapper).toHaveAttribute('id', 'avatar');
    expect(wrapper).toHaveAttribute('aria-label', 'User');
    expect(wrapper.style.opacity).toBe('0.5');
    expect(wrapper).toHaveClass('bh-avatar__size-20');
    expect(getSize(wrapper)).toBe('');
    expect(ref.current).toBe(wrapper);
  });

  test('a styled() wrapper adds its class and keeps forwardedAs', () => {
    const Wrapped = styled(Avatar)`
      border-radius: 8px;
    `;
    customRender(
      <>
        <Wrapped
          data-testid="wrapped"
          src="https://example.com/avatar.png"
        />
        <Wrapped
          data-testid="div"
          forwardedAs="div"
        />
      </>,
    );
    const wrapped = screen.getByTestId('wrapped');

    expect(wrapped.tagName).toBe('SPAN');
    expect(wrapped).toHaveClass('bh-avatar', 'bh-avatar__rounded');
    expect(wrapped.classList.length).toBeGreaterThan(2);
    expect(screen.getByTestId('div').tagName).toBe('DIV');
    expect(screen.getByTestId('div')).not.toHaveAttribute('as');
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      renderToString(
        sheet.collectStyles(
          <>
            <Avatar src="https://example.com/avatar.png" />
            <Avatar />
            <Avatar>
              <CopyIcon />
            </Avatar>
            <Avatar>
              <Skeleton />
            </Avatar>
          </>,
        ),
      );

      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
