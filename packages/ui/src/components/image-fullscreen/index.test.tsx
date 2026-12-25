import path from 'path';
import postcss from 'postcss';
import { describe, test, expect, afterEach, beforeAll, vi } from 'vitest';
import { useState } from 'react';
import { act, cleanup, fireEvent, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { css, ServerStyleSheet } from 'styled-components';
import { customRender, TestProvider } from '@/ui/tests';
import {
  ImageFullScreen,
  ImageFullScreenAuthor,
  ImageFullScreenAuthorAvatar,
  ImageFullScreenAuthorName,
  ImageFullScreenAuthorTag,
  ImageFullScreenCarouselButtons,
  ImageFullScreenCarouselPrevButton,
  ImageFullScreenData,
  ImageFullScreenImage,
  ImageFullScreenPreviewImage,
  ImageFullScreenStyled,
  ImageFullScreenToolbar,
} from './index';
import { ZoommableImage } from './zoommable-image';
import classes from './styles.module.scss';
import zoommableClasses from './zoommable-image/styles.module.scss';

/** The rules of a compiled module: `<media> <selector>` → declarations. */
const readRules = async (module: string): Promise<[string, string][]> => {
  // eslint-disable-next-line import/no-relative-packages
  const { compileScss } = await import('../../../build/scss');
  const { css: cssText } = await compileScss(
    path.join(__dirname, module),
    path.resolve(__dirname, '../..'),
  );
  const rules: [string, string][] = [];
  postcss.parse(cssText).walkRules((rule) => {
    const parent = rule.parent as postcss.AtRule;
    rules.push([
      `${parent.type === 'atrule' ? `${parent.params} ` : ''}${rule.selector}`.replace(
        /\s+/g,
        ' ',
      ),
      (rule.nodes as postcss.Declaration[])
        .map(({ prop, value }) => `${prop}: ${value.replace(/\s+/g, ' ')}`)
        .join('; '),
    ]);
  });
  return rules;
};

const getDialog = () => screen.getByRole('dialog');

const data: ImageFullScreenData = Array.from({ length: 20 }, (_, index) => ({
  id: `i${index}`,
  url: `https://example.com/full${index}.png`,
  previewUrl: `https://example.com/preview${index}.png`,
  name: `image ${index}`,
  width: 512,
  height: 512,
}));

const getFullImages = () =>
  [...document.querySelectorAll('img')].filter((img) =>
    img.src.includes('/full'),
  );

const getRenderedSlides = () =>
  getFullImages().map((img) => Number(img.src.match(/full(\d+)/)![1]));

describe('ImageFullScreen', () => {
  beforeAll(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}

        disconnect() {}
      },
    );
  });

  afterEach(() => {
    cleanup();
  });

  test('renders full images only around the active slide', () => {
    customRender(
      <ImageFullScreen
        open
        data={data}
        item="i10"
      />,
    );

    expect(getRenderedSlides()).toEqual([9, 10, 11]);
  });

  test('lazy loads the thumbnails', () => {
    customRender(
      <ImageFullScreen
        open
        data={data}
      />,
    );

    const thumbnails = [...document.querySelectorAll('img')].filter((img) =>
      img.src.includes('/preview'),
    );

    expect(thumbnails).toHaveLength(data.length);
    thumbnails.forEach((img) => {
      expect(img.getAttribute('loading')).toBe('lazy');
      expect(img.getAttribute('decoding')).toBe('async');
    });
  });

  test('is a dialog that closes on Escape', () => {
    const onClose = vi.fn();

    customRender(
      <ImageFullScreen
        open
        data={data}
        onClose={onClose}
      />,
    );

    expect(screen.getByRole('dialog')).not.toBeNull();

    fireEvent.keyUp(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('falls back to the first slide for an unknown item', () => {
    customRender(
      <ImageFullScreen
        open
        data={data}
        item="unknown"
      />,
    );

    expect(getRenderedSlides()).toEqual([0, 1]);
  });

  test('reopening starts from the item again without the old zoom', () => {
    let setOpen: (open: boolean) => void = () => {};

    const Host = () => {
      const [open, setOpenState] = useState(true);
      setOpen = setOpenState;

      return (
        <ImageFullScreen
          open={open}
          data={data}
          item="i5"
        />
      );
    };

    customRender(<Host />);

    fireEvent.keyDown(document, { code: 'ArrowRight' });
    expect(getRenderedSlides()).toEqual([5, 6, 7]);

    // Zoom the active image: the carousel buttons are hidden while zooming.
    const buttonsCount = document.querySelectorAll('button').length;
    fireEvent.doubleClick(getFullImages()[1].parentElement!);
    expect(document.querySelectorAll('button').length).toBeLessThan(
      buttonsCount,
    );

    act(() => setOpen(false));
    act(() => setOpen(true));

    expect(getRenderedSlides()).toEqual([4, 5, 6]);
    expect(document.querySelectorAll('button')).toHaveLength(buttonsCount);
  });

  test('renders the classes of the SCSS modules', () => {
    expect(Object.keys(classes)).toEqual([
      'root',
      'backdrop',
      'container',
      'content',
      'top-block',
      'top-block-content',
      'author',
      'author-name',
      'main',
      'carousel',
      'carousel-container',
      'slide',
      'image',
      'carousel-buttons',
      'carousel-button',
      'preview',
      'preview-images',
      'preview-image-wrapper',
      'preview-image',
      'preview-image-active',
    ]);
    expect(zoommableClasses).toEqual({
      root: 'bh-image-fullscreen-zoommable-image',
      wrapper: 'bh-image-fullscreen-zoommable-image__wrapper',
      image: 'bh-image-fullscreen-zoommable-image__image',
    });

    customRender(
      <ImageFullScreen
        open
        data={data.slice(0, 3)}
        item="i1"
        toolbar={<ImageFullScreenToolbar>toolbar</ImageFullScreenToolbar>}
      />,
    );
    const dialog = getDialog();
    const [backdrop, container] = Array.from(dialog.children);
    const content = container.firstElementChild as HTMLElement;
    const [topBlock, main] = Array.from(content.children);
    const [carousel, preview] = Array.from(main.children);
    const [carouselContainer, buttons] = Array.from(carousel.children);
    const slide = carouselContainer.children[1];
    const image = slide.firstElementChild as HTMLElement;

    expect(dialog.getAttribute('class')).toBe('bh-image-fullscreen');
    expect(backdrop).toHaveClass(
      'bh-backdrop',
      'bh-image-fullscreen__backdrop',
    );
    expect(container.getAttribute('class')).toBe(
      'bh-container bh-image-fullscreen__container',
    );
    expect(content).toHaveClass('bh-image-fullscreen__content');
    expect(topBlock).toHaveClass('bh-image-fullscreen__top-block');
    expect(topBlock.firstElementChild).toHaveClass(
      'bh-image-fullscreen__top-block-content',
    );
    expect(main).toHaveClass('bh-image-fullscreen__main');
    expect(carousel).toHaveClass('bh-image-fullscreen__carousel');
    expect(carouselContainer).toHaveClass(
      'bh-image-fullscreen__carousel-container',
    );
    expect(slide).toHaveClass('bh-image-fullscreen__slide');
    expect(image.getAttribute('class')).toBe(
      'bh-image-fullscreen-zoommable-image bh-image-fullscreen__image',
    );
    expect(image.firstElementChild).toHaveClass(
      'bh-image-fullscreen-zoommable-image__wrapper',
    );
    expect(image.querySelector('img')).toHaveClass(
      'bh-image',
      'bh-image-fullscreen-zoommable-image__image',
    );
    expect(buttons).toHaveClass('bh-image-fullscreen__carousel-buttons');
    buttons.querySelectorAll('button').forEach((button) => {
      expect(button).toHaveClass(
        'bh-button',
        'bh-image-fullscreen__carousel-button',
      );
    });
    expect(preview).toHaveClass('bh-image-fullscreen__preview');
    expect(preview.firstElementChild).toHaveClass(
      'bh-image-fullscreen__preview-images',
    );
    expect(preview.firstElementChild?.firstElementChild).toHaveClass(
      'bh-image-fullscreen__preview-image-wrapper',
    );
  });

  test('the carousel buttons are as far apart as the active image, scaled', () => {
    customRender(
      <ImageFullScreen
        open
        data={data.slice(0, 2)}
      />,
    );
    const buttons = document.querySelector(
      '.bh-image-fullscreen__carousel-buttons',
    ) as HTMLElement;

    expect(
      buttons.style.getPropertyValue('--bothub-image-fullscreen-image-width'),
    ).toBe(
      'calc((1 + var(--bothub-ui-scale-on, 0) * (var(--bothub-scale, 1) - 1)) * 512px)',
    );
  });

  test('the previews are 64px skeleton images, the active one has its class', () => {
    customRender(
      <ImageFullScreen
        open
        data={data.slice(0, 3)}
        item="i1"
      />,
    );
    const previews = [...document.querySelectorAll('img[data-index]')];

    expect(previews).toHaveLength(3);
    previews.forEach((img, index) => {
      expect(img).toHaveAttribute('width', '64');
      expect(img).toHaveAttribute('height', '64');
      expect(img.classList.contains('bh-image-fullscreen__preview-image')).toBe(
        true,
      );
      expect(
        img.classList.contains('bh-image-fullscreen__preview-image-active'),
      ).toBe(index === 1);
    });
    // The skeleton of a loading preview gets the classes too.
    expect(
      previews[1].parentElement?.querySelector('.bh-skeleton'),
    ).toHaveClass('bh-image-fullscreen__preview-image-active');

    fireEvent.click(previews[2]);
    expect(previews[2]).toHaveClass(
      'bh-image-fullscreen__preview-image-active',
    );
  });

  test('the legacy parts render the classes, their ids are the classes', () => {
    const { container } = customRender(
      <ImageFullScreenStyled>
        <ImageFullScreenAuthor>
          <ImageFullScreenAuthorAvatar />
          <ImageFullScreenAuthorName>Name</ImageFullScreenAuthorName>
          <ImageFullScreenAuthorTag>tag</ImageFullScreenAuthorTag>
        </ImageFullScreenAuthor>
        <ImageFullScreenCarouselButtons
          $imageWidth={100}
          style={{ top: 1 }}
        >
          <ImageFullScreenCarouselPrevButton />
        </ImageFullScreenCarouselButtons>
        <ImageFullScreenPreviewImage
          $active
          src="https://example.com/a.png"
          width={1000}
        />
        <ImageFullScreenImage
          imageProps={{ src: 'https://example.com/b.png' }}
        />
      </ImageFullScreenStyled>,
    );
    const root = container.firstElementChild as HTMLElement;
    const [author, buttons, , image] = Array.from(root.children).filter(
      (element) => !element.classList.contains('bh-skeleton'),
    ) as HTMLElement[];

    expect(root).toHaveClass('bh-image-fullscreen');
    expect(author).toHaveClass('bh-image-fullscreen__author');
    // 30px, as the attrs set it.
    expect(author.firstElementChild).toHaveClass('bh-avatar');
    expect(
      (author.firstElementChild as HTMLElement).style.getPropertyValue(
        '--bothub-avatar-size',
      ),
    ).toContain('30px');
    expect(screen.getByText('Name')).toHaveClass(
      'bh-typography__body-m-medium',
      'bh-image-fullscreen__author-name',
    );
    expect(screen.getByText('tag').parentElement).toHaveClass('bh-badge__info');
    expect(buttons).toHaveClass('bh-image-fullscreen__carousel-buttons');
    expect(buttons.style.top).toBe('1px');
    expect(
      buttons.style.getPropertyValue('--bothub-image-fullscreen-image-width'),
    ).toContain('100px');
    expect(buttons.firstElementChild).toHaveClass(
      'bh-image-fullscreen__carousel-button',
    );
    const preview = root.querySelector(
      '.bh-image-fullscreen__preview-image-active',
    ) as HTMLElement;
    expect(preview).toBeDefined();
    expect(root.querySelector('img[width="64"]')).toHaveClass(
      'bh-image-fullscreen__preview-image',
    );
    expect(image).toHaveClass(
      'bh-image-fullscreen-zoommable-image',
      'bh-image-fullscreen__image',
    );
    expect(
      css`
        ${ImageFullScreenAuthor} ${ImageFullScreenAuthorName} {
          color: red;
        }
      `.join(''),
    ).toContain(
      '.bh-image-fullscreen__author .bh-image-fullscreen__author-name',
    );
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(
          <TestProvider>
            <ZoommableImage
              className="custom"
              imageProps={{ src: 'https://example.com/a.png', width: 100 }}
            />
          </TestProvider>,
        ),
      );

      expect(html).toContain('bh-image-fullscreen-zoommable-image__wrapper');
      expect(sheet.getStyleTags()).not.toMatch(/transform-origin/);
    } finally {
      sheet.seal();
    }
  });

  test('the media queries of the former adaptive() calls and template', async () => {
    const rules = await readRules('styles.module.scss');
    const media = rules
      .map(([selector]) => selector)
      .filter((selector) => selector.startsWith('('));

    expect(media).toEqual([
      '(max-height: 600px) .bh-image-fullscreen',
      '(max-height: 460px) .bh-image-fullscreen',
      '(max-height: 440px) .bh-image-fullscreen',
      '(max-width: 550px) .bh-image-fullscreen__image > * > img',
      '(max-height: 600px) .bh-image-fullscreen__image > * > img',
      '(max-width: 550px) .bh-image-fullscreen__image > div > span',
      '(max-width: 600px) .bh-image-fullscreen__image > div > span',
      '(max-height: 600px) .bh-image-fullscreen__image > div > span',
      '(max-width: 550px) .bh-image-fullscreen__carousel-buttons',
      '(max-height: 600px) .bh-image-fullscreen__carousel-buttons',
      '(max-width: 550px) .bh-image-fullscreen__preview',
    ]);
    expect(new Map(rules).get('.bh-image-fullscreen')).toContain(
      'z-index: 8; pointer-events: none',
    );
    expect(new Map(rules).get('(max-height: 440px) .bh-image-fullscreen')).toBe(
      '--bothub-scale: 0.5',
    );
  });
});
