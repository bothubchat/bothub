import { createRef } from 'react';
import { describe, test, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import {
  css,
  ServerStyleSheet,
  styled,
  ThemeProvider as StyledThemeProvider,
} from 'styled-components';
import { customRender, TestProvider } from '@/ui/tests';
import { scaleValue } from '@/ui/styles/scale/static';
import { standardDark } from '@/ui/theme';
import { Image, ImageImg, ImagePicture, ImageSkeleton } from './index';
import classes from './styles.module.scss';

const getProperty = (element: Element | null, name: string) =>
  (element as HTMLElement | null)?.style.getPropertyValue(name);

const getImg = () => document.querySelector('img')!;

const hasSkeleton = (container: HTMLElement) =>
  container.querySelector('span') !== null;

describe('Image', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    document.head
      .querySelectorAll('link[rel="preload"]')
      .forEach((link) => link.remove());
  });

  test('hides the skeleton after the image loads', () => {
    const { container } = customRender(
      <Image
        src="https://example.com/a.png"
        width={64}
        height={64}
        loading="skeleton"
      />,
    );

    expect(hasSkeleton(container)).toBe(true);

    fireEvent.load(getImg());
    expect(hasSkeleton(container)).toBe(false);
  });

  test('shows the skeleton again when src changes', () => {
    const { container, rerender } = customRender(
      <Image
        src="https://example.com/a.png"
        loading="skeleton"
      />,
    );

    fireEvent.load(getImg());
    expect(hasSkeleton(container)).toBe(false);

    rerender(
      <TestProvider>
        <Image
          src="https://example.com/b.png"
          loading="skeleton"
        />
      </TestProvider>,
    );
    expect(hasSkeleton(container)).toBe(true);
  });

  test('does not wait for the load event of an already complete image', () => {
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(
      true,
    );
    vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(
      64,
    );

    const { container } = customRender(
      <Image
        src="https://example.com/a.png"
        loading="skeleton"
      />,
    );

    expect(hasSkeleton(container)).toBe(false);
  });

  test('renders the preload link into the head without react-helmet', () => {
    customRender(
      <Image
        src="https://example.com/a.png"
        preload
        fetchPriority="high"
      />,
    );

    const link = document.head.querySelector('link[rel="preload"]');
    expect(link).not.toBeNull();
    expect(link!.getAttribute('href')).toBe('https://example.com/a.png');
    expect(link!.getAttribute('as')).toBe('image');
    expect(link!.getAttribute('fetchpriority')).toBe('high');
  });

  test('keeps media on adaptive preload links', () => {
    customRender(
      <Image
        src={{
          mobile: 'https://example.com/mobile.png',
          desktop: 'https://example.com/desktop.png',
        }}
        preload
      />,
    );

    const links = [...document.head.querySelectorAll('link[rel="preload"]')];
    expect(links).toHaveLength(2);
    links.forEach((link) => expect(link.getAttribute('media')).toBeTruthy());
  });

  test('renders an <img> for a picture without a desktop source', () => {
    const { container } = customRender(
      <Image
        src={{ mobile: 'https://example.com/mobile.png' }}
        loading="skeleton"
      />,
    );

    expect(getImg().getAttribute('src')).toBe('https://example.com/mobile.png');

    fireEvent.load(getImg());
    expect(hasSkeleton(container)).toBe(false);
  });

  test('a lazy image stays laid out while the skeleton is shown', () => {
    customRender(
      <Image
        src="https://example.com/a.png"
        loading="skeleton"
        lazy
      />,
    );

    const img = getImg();
    expect(img.getAttribute('loading')).toBe('lazy');
    expect(getComputedStyle(img).display).not.toBe('none');
  });

  test('decodes a lazy image asynchronously unless decoding is set', () => {
    const { rerender } = customRender(
      <Image
        src="https://example.com/a.png"
        lazy
      />,
    );
    expect(getImg().getAttribute('decoding')).toBe('async');

    rerender(
      <TestProvider>
        <Image
          src="https://example.com/a.png"
          lazy
          decoding="sync"
        />
      </TestProvider>,
    );
    expect(getImg().getAttribute('decoding')).toBe('sync');

    rerender(
      <TestProvider>
        <Image src="https://example.com/a.png" />
      </TestProvider>,
    );
    expect(getImg().hasAttribute('decoding')).toBe(false);
    expect(getImg().hasAttribute('loading')).toBe(false);
  });

  test('puts loading and decoding on the <img> of a picture', () => {
    const { container } = customRender(
      <Image
        src={{ mobile: 'https://example.com/m.png' }}
        lazy
      />,
    );

    const img = getImg();
    expect(img.getAttribute('loading')).toBe('lazy');
    expect(img.getAttribute('decoding')).toBe('async');
    expect(container.querySelector('picture')?.hasAttribute('decoding')).toBe(
      false,
    );
  });

  describe('styles', () => {
    test('the classes are those of the SCSS module', () => {
      expect(classes).toEqual({
        root: 'bh-image',
        hidden: 'bh-image__hidden',
        'hidden-lazy': 'bh-image__hidden-lazy',
        width: 'bh-image__width',
        height: 'bh-image__height',
        'picture-hidden': 'bh-image__picture-hidden',
        skeleton: 'bh-image__skeleton',
        'skeleton-width': 'bh-image__skeleton-width',
        'skeleton-height': 'bh-image__skeleton-height',
      });
    });

    test('sizes are classes with scaled custom properties, only when set', () => {
      const { container } = customRender(
        <>
          <Image src="https://example.com/a.png" />
          <Image
            src="https://example.com/a.png"
            width={64}
            height="50%"
          />
          <Image
            src="https://example.com/a.png"
            height={1}
          />
        </>,
      );
      const [plain, sized, small] = container.querySelectorAll('img');

      expect(plain.getAttribute('class')).toBe('bh-image');
      expect(plain.hasAttribute('style')).toBe(false);
      expect(sized.getAttribute('class')).toBe(
        'bh-image bh-image__width bh-image__height',
      );
      expect(getProperty(sized, '--bothub-image-width')).toBe(
        'calc((1 + var(--bothub-ui-scale-on, 0) * (var(--bothub-scale, 1) - 1)) * 64px)',
      );
      expect(getProperty(sized, '--bothub-image-height')).toBe('50%');
      expect(sized.getAttribute('width')).toBe('64');
      expect(sized.getAttribute('height')).toBe('50%');
      expect(small.getAttribute('class')).toBe('bh-image bh-image__height');
      expect(getProperty(small, '--bothub-image-height')).toBe('1px');
    });

    test('px in a string size are scaled too', () => {
      const { container } = customRender(
        <Image
          src="https://example.com/a.png"
          width="calc(100% - 20px)"
        />,
      );

      expect(
        getProperty(container.querySelector('img'), '--bothub-image-width'),
      ).toBe(scaleValue('width', 'calc(100% - 20px)'));
    });

    test('the hidden image while the skeleton is shown', () => {
      const { container } = customRender(
        <>
          <Image
            src="https://example.com/a.png"
            loading="skeleton"
          />
          <Image
            src="https://example.com/b.png"
            loading="skeleton"
            lazy
          />
        </>,
      );
      const [hidden, lazy] = container.querySelectorAll('img');

      expect(hidden).toHaveClass('bh-image', 'bh-image__hidden');
      expect(lazy).toHaveClass('bh-image', 'bh-image__hidden-lazy');
      expect(lazy).not.toHaveClass('bh-image__hidden');

      fireEvent.load(hidden);

      expect(hidden.getAttribute('class')).toBe('bh-image');
    });

    test('the skeleton takes a number size with the scale', () => {
      const { container } = customRender(
        <>
          <Image
            src="https://example.com/a.png"
            loading="skeleton"
            width={64}
            height={32}
            className="custom"
          />
          <Image
            src="https://example.com/b.png"
            loading="skeleton"
            width="5rem"
            height="30"
          />
        </>,
      );
      const [sized, strings] = container.querySelectorAll('.bh-skeleton');

      expect(sized).toHaveClass(
        'bh-skeleton__rounded',
        'bh-image__skeleton',
        'bh-image__skeleton-width',
        'bh-image__skeleton-height',
        'custom',
      );
      expect(getProperty(sized, '--bothub-skeleton-width')).toBe(
        scaleValue('width', '64px'),
      );
      expect(getProperty(sized, '--bothub-skeleton-height')).toBe(
        scaleValue('height', '32px'),
      );
      expect(strings).toHaveClass('bh-image__skeleton');
      expect(strings).not.toHaveClass(
        'bh-image__skeleton-width',
        'bh-image__skeleton-height',
      );
      expect(getProperty(strings, '--bothub-skeleton-width')).toBe('5rem');
      expect(getProperty(strings, '--bothub-skeleton-height')).toBe('30px');
    });

    test('a picture: hidden with the skeleton, sizes on its <img>', () => {
      const { container } = customRender(
        <Image
          src={{
            mobile: 'https://example.com/m.png',
            desktop: { src: 'https://example.com/d.png', width: 120 },
          }}
          loading="skeleton"
          className="custom"
          style={{ opacity: 0.5 }}
        />,
      );
      const picture = container.querySelector('picture')!;
      const img = container.querySelector('img')!;

      expect(picture.getAttribute('class')).toBe(
        'bh-image__picture-hidden custom',
      );
      expect(picture.style.opacity).toBe('0.5');
      expect(container.querySelector('source')?.hasAttribute('class')).toBe(
        false,
      );
      expect(img.getAttribute('class')).toBe(
        'bh-image bh-image__hidden bh-image__width',
      );
      expect(getProperty(img, '--bothub-image-width')).toBe(
        scaleValue('width', '120px'),
      );

      fireEvent.load(img);

      expect(picture.getAttribute('class')).toBe('custom');
      expect(img.getAttribute('class')).toBe('bh-image bh-image__width');
    });

    test('passes className, style, DOM props and ref to the <img>', () => {
      const ref = createRef<HTMLImageElement>();
      const { container } = customRender(
        <Image
          ref={ref}
          src="https://example.com/a.png"
          width={40}
          className="custom"
          style={{ opacity: 0.5 }}
          id="image"
          alt="A"
        />,
      );
      const img = container.querySelector('img')!;

      expect(img).toHaveClass('bh-image', 'bh-image__width', 'custom');
      expect(img).toHaveAttribute('id', 'image');
      expect(img).toHaveAttribute('alt', 'A');
      expect(img.style.opacity).toBe('0.5');
      expect(getProperty(img, '--bothub-image-width')).toBe(
        scaleValue('width', '40px'),
      );
      expect(ref.current).toBe(img);
    });

    test('a styled() wrapper adds its class and keeps forwardedAs', () => {
      const Wrapped = styled(Image)`
        border-radius: 4px;
      `;
      customRender(
        <>
          <Wrapped
            src="https://example.com/a.png"
            data-testid="img"
          />
          <Wrapped
            src={{ desktop: 'https://example.com/a.png' }}
            data-testid="picture"
          />
          <Wrapped
            src="https://example.com/a.png"
            forwardedAs="video"
            data-testid="video"
          />
        </>,
      );
      const img = screen.getByTestId('img');

      expect(img.tagName).toBe('IMG');
      expect(img).toHaveClass('bh-image');
      expect(img.classList.length).toBeGreaterThan(1);
      expect(screen.getByTestId('picture').tagName).toBe('PICTURE');
      expect(screen.getByTestId('picture').classList.length).toBeGreaterThan(0);
      expect(screen.getByTestId('video').tagName).toBe('VIDEO');
      expect(screen.getByTestId('video')).not.toHaveAttribute('as');
    });

    test('the ImageImg selector matches the <img> of an Image', () => {
      expect(
        css`
          ${ImageImg} {
            width: 100%;
          }
        `.join(''),
      ).toContain('.bh-image');

      const { container } = customRender(
        <>
          <Image src="https://example.com/a.png" />
          <Image src={{ mobile: 'https://example.com/m.png' }} />
        </>,
      );

      expect(container.querySelectorAll('img.bh-image')).toHaveLength(2);
    });

    test('legacy styled parts render the image classes', () => {
      const { container } = customRender(
        <>
          <ImageImg
            src="https://example.com/a.png"
            $hidden
            $lazy
            width={20}
            className="custom"
          />
          <ImagePicture $hidden />
          <ImageSkeleton
            $width={30}
            width={10}
            height={10}
          />
        </>,
      );
      const img = container.querySelector('img')!;

      expect(img).toHaveClass(
        'bh-image',
        'bh-image__hidden-lazy',
        'bh-image__width',
        'custom',
      );
      expect(getProperty(img, '--bothub-image-width')).toBe(
        scaleValue('width', '20px'),
      );
      expect(container.querySelector('picture')).toHaveClass(
        'bh-image__picture-hidden',
      );
      const skeleton = container.querySelector('.bh-skeleton')!;
      expect(skeleton).toHaveClass(
        'bh-image__skeleton',
        'bh-image__skeleton-width',
      );
      expect(skeleton).not.toHaveClass('bh-image__skeleton-height');
      expect(getProperty(skeleton, '--bothub-skeleton-width')).toBe(
        scaleValue('width', '30px'),
      );
      expect(getProperty(skeleton, '--bothub-skeleton-height')).toBe('10px');
    });

    test('renders no styled-components CSS', () => {
      const sheet = new ServerStyleSheet();
      try {
        renderToString(
          sheet.collectStyles(
            <StyledThemeProvider theme={standardDark}>
              <Image
                src="https://example.com/a.png"
                width={20}
                loading="skeleton"
              />
              <Image
                src={{
                  mobile: 'https://example.com/m.png',
                  desktop: 'https://example.com/d.png',
                }}
                lazy
              />
            </StyledThemeProvider>,
          ),
        );

        expect(sheet.getStyleTags()).toBe('');
      } finally {
        sheet.seal();
      }
    });
  });
});
