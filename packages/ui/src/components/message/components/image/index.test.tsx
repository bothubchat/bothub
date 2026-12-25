import { useState } from 'react';
import {
  describe,
  test,
  expect,
  afterEach,
  beforeEach,
  vi,
  type Mock,
} from 'vitest';
import { act, cleanup, fireEvent } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { css, ServerStyleSheet, styled } from 'styled-components';
import { scaleValue } from '@/ui/styles/scale/static';
import { customRender, TestProvider } from '@/ui/tests';
import {
  MessageImage,
  MessageImageButton,
  MessageImageButtonContent,
  MessageImageButtons,
  MessageImageButtonsContent,
  MessageImageButtonsStyled,
  MessageImageButtonStyled,
  MessageImageButtonZoneWrapper,
  MessageImageGrid,
  MessageImageNative,
  MessageImageProps,
  MessageImageSkeleton,
  MessageImageStyled,
} from '.';

const deferred = <T,>() => {
  let resolve: (value: T) => void = () => {};
  let reject: (reason: unknown) => void = () => {};
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

const okResponse = (body: string) => ({
  ok: true,
  blob: () => Promise.resolve(new Blob([body])),
});

// Without buttons the only element next to the image is the skeleton.
const isSkeletonShown = (container: HTMLElement) =>
  Array.from(container.firstElementChild!.children).some(
    (child) => child.tagName !== 'IMG',
  );

describe('MessageImage', () => {
  let setSrc: (src: string) => void;
  let createObjectURL: Mock<typeof URL.createObjectURL>;
  let revokeObjectURL: Mock<typeof URL.revokeObjectURL>;

  const renderImage = (props: MessageImageProps) => {
    const Parent = () => {
      const [src, set] = useState(props.src);
      setSrc = set;
      return (
        <MessageImage
          {...props}
          src={src}
        />
      );
    };

    return customRender(<Parent />);
  };

  beforeEach(() => {
    let count = 0;
    createObjectURL = vi.fn(() => `blob:${++count}`);
    revokeObjectURL = vi.fn<typeof URL.revokeObjectURL>();
    URL.createObjectURL = createObjectURL;
    URL.revokeObjectURL = revokeObjectURL;
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  test('hides the skeleton and calls onLoad when the image loads', () => {
    const onLoad = vi.fn();
    const { container } = renderImage({ src: 'a.png', onLoad });

    expect(isSkeletonShown(container)).toBe(true);

    fireEvent.load(container.querySelector('img')!);

    expect(isSkeletonShown(container)).toBe(false);
    expect(onLoad).toHaveBeenCalledTimes(1);
  });

  test('hides the skeleton and calls onError when the image fails', () => {
    const onError = vi.fn();
    const { container } = renderImage({ src: 'a.png', onError });

    fireEvent.error(container.querySelector('img')!);

    expect(isSkeletonShown(container)).toBe(false);
    expect(onError).toHaveBeenCalledTimes(1);
  });

  test('shows the skeleton again for a new src', () => {
    const { container } = renderImage({ src: 'a.png' });

    fireEvent.load(container.querySelector('img')!);
    act(() => setSrc('b.png'));

    expect(isSkeletonShown(container)).toBe(true);
  });

  test('keeps only the image of the latest src', async () => {
    const first = deferred<ReturnType<typeof okResponse>>();
    const second = deferred<ReturnType<typeof okResponse>>();
    const fetch = vi
      .fn()
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise);
    vi.stubGlobal('fetch', fetch);
    const { container } = renderImage({ src: 'a.png', fetchImage: true });

    act(() => setSrc('b.png'));
    await act(async () => second.resolve(okResponse('b')));
    await act(async () => first.resolve(okResponse('a')));

    expect(fetch).toHaveBeenCalledTimes(2);
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(container.querySelector('img')!.getAttribute('src')).toBe('blob:1');
  });

  test('revokes the blob URL on unmount', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(okResponse('a'))),
    );
    const { unmount } = renderImage({ src: 'a.png', fetchImage: true });

    await act(async () => {});
    unmount();

    expect(revokeObjectURL).toHaveBeenCalledWith('blob:1');
  });

  test('does not create a blob URL after unmount', async () => {
    const response = deferred<ReturnType<typeof okResponse>>();
    vi.stubGlobal(
      'fetch',
      vi.fn(() => response.promise),
    );
    const { unmount } = renderImage({ src: 'a.png', fetchImage: true });

    unmount();
    await act(async () => response.resolve(okResponse('a')));

    expect(createObjectURL).not.toHaveBeenCalled();
  });

  test('hides the skeleton when the fetch fails', async () => {
    const response = deferred<ReturnType<typeof okResponse>>();
    vi.stubGlobal(
      'fetch',
      vi.fn(() => response.promise),
    );
    const { container } = renderImage({ src: 'a.png', fetchImage: true });

    await act(async () => response.reject(new Error('Network error')));

    expect(container.querySelector('img')).toBeNull();
    expect(isSkeletonShown(container)).toBe(false);
  });
});

const block = 'bh-message-components-image';

describe('MessageImage classes', () => {
  afterEach(() => {
    cleanup();
  });

  const render = (node: React.ReactElement) =>
    customRender(node).container.firstElementChild as HTMLElement;

  // Of the message module only: Image has classes of its own.
  const imageClasses = (root: HTMLElement) =>
    [...root.querySelector('img')!.classList]
      .filter((name) => name.startsWith(block))
      .map((name) => name.replace(block, ''))
      .join(' ');

  test('the frame, the skeleton and the image have their classes', () => {
    const root = render(
      <MessageImage
        src="a.png"
        className="custom"
        width={200}
        height={100}
        alt="alt"
        title="title"
      />,
    );
    const skeleton = root.firstElementChild as HTMLElement;
    const image = root.querySelector('img')!;

    expect(root.className).toBe(`${block} custom`);
    expect(skeleton).toHaveClass('bh-skeleton', `${block}__skeleton`);
    // The size of the image, scaled like the CSS of the package.
    expect(skeleton.style.getPropertyValue('--bothub-skeleton-width')).toBe(
      scaleValue('width', '200px'),
    );
    expect(skeleton.style.getPropertyValue('--bothub-skeleton-height')).toBe(
      scaleValue('height', '100px'),
    );
    expect(image).toHaveAttribute('alt', 'alt');
    expect(image).toHaveAttribute('title', 'title');
    expect(imageClasses(root)).toBe('__native __native-loading');

    fireEvent.load(image);
    expect(imageClasses(root)).toBe('__native');
  });

  test('the cursor: progress wins over clickable', () => {
    const classesOf = (props: Partial<MessageImageProps>) => {
      const classes = imageClasses(
        render(
          <MessageImage
            src="a.png"
            disableSkeleton
            {...props}
          />,
        ),
      );
      cleanup();
      return classes;
    };

    expect(classesOf({})).toBe('__native');
    expect(classesOf({ clickable: true })).toBe('__native __native-clickable');
    expect(classesOf({ clickable: true, progress: true })).toBe(
      '__native __native-progress',
    );
  });

  test('the buttons of a narrow image stand in a column', () => {
    const classesOf = (width: number) => {
      const root = render(
        <MessageImage
          src="a.png"
          width={width}
          buttons={
            <MessageImageButtons
              className="custom"
              id="buttons"
            >
              <MessageImageButton>Button</MessageImageButton>
            </MessageImageButtons>
          }
        />,
      );
      const buttons = root.querySelector('#buttons')!;
      const classes = [buttons, buttons.firstElementChild!].map(
        ({ className }) => className,
      );
      cleanup();
      return classes;
    };
    const list = `${block}-button-list`;

    expect(classesOf(300)).toEqual([`${list} custom`, `${list}__content`]);
    expect(classesOf(150)).toEqual([
      `${list} custom`,
      `${list}__content ${list}__column`,
    ]);
  });

  test('a button is a Button in a frame, with `zone` over the image', () => {
    const onClick = vi.fn();
    const root = render(
      <MessageImageButton
        className="custom"
        aria-label="label"
        onClick={onClick}
      >
        Button
      </MessageImageButton>,
    );
    const button = root.firstElementChild as HTMLElement;

    expect(root.className).toBe(`${block}-button custom`);
    expect(button.tagName).toBe('BUTTON');
    expect(button).toHaveClass('bh-button', `${block}-button__content`);
    expect(button).toHaveAttribute('aria-label', 'label');
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
    // Over the padding of Button.
    expect(getComputedStyle(button).padding).toBe('0px');
    expect(getComputedStyle(button).pointerEvents).toBe('auto');
    cleanup();

    const zone = render(<MessageImageButton zone>Button</MessageImageButton>)
      .firstElementChild as HTMLElement;
    expect(zone.className).toBe(`${block}-button__zone`);
    expect(zone.firstElementChild?.tagName).toBe('BUTTON');
  });

  test('the parts are selectors of what the components render', () => {
    const parts = {
      [block]: MessageImageStyled,
      [`${block}__skeleton`]: MessageImageSkeleton,
      [`${block}__native`]: MessageImageNative,
      [`${block}-grid`]: MessageImageGrid,
      [`${block}-button`]: MessageImageButtonStyled,
      [`${block}-button__zone`]: MessageImageButtonZoneWrapper,
      [`${block}-button__content`]: MessageImageButtonContent,
      [`${block}-button-list`]: MessageImageButtonsStyled,
      [`${block}-button-list__content`]: MessageImageButtonsContent,
    };
    Object.entries(parts).forEach(([className, Part]) =>
      expect(
        css`
          > :not(${Part}) {
            max-width: 100%;
          }
        `.join(''),
      ).toContain(`:not(.${className}) {`),
    );

    // As the arrow buttons of a message and the attachments of client do.
    const Zone = styled(MessageImageButton).attrs({ zone: true })`
      ${MessageImageButtonZoneWrapper} {
        justify-content: flex-start;
      }
    `;
    const Attachments = styled.div`
      ${MessageImageGrid} {
        width: 50%;
      }
    `;
    const root = render(
      <Attachments>
        <MessageImageGrid id="grid">
          <Zone>Button</Zone>
        </MessageImageGrid>
      </Attachments>,
    );
    const grid = root.querySelector('#grid')!;
    expect(grid).toHaveClass(`${block}-grid`);
    expect(getComputedStyle(grid).width).toBe('50%');
    expect(
      getComputedStyle(root.querySelector(`.${block}-button__zone`)!)
        .justifyContent,
    ).toBe('flex-start');
  });

  test('the parts render the classes of the components', () => {
    const root = render(
      <MessageImageStyled className="custom">
        <MessageImageSkeleton
          $width={120}
          $height={90}
        />
        <MessageImageNative
          $loading
          $clickable
          $progress={false}
          src="a.png"
        />
        <MessageImageButtonsContent $column />
      </MessageImageStyled>,
    );
    const skeleton = root.firstElementChild as HTMLElement;

    expect(root).toHaveClass(block, 'custom');
    expect(skeleton).toHaveClass(`${block}__skeleton`);
    expect(skeleton.style.getPropertyValue('--bothub-skeleton-width')).toBe(
      scaleValue('width', '120px'),
    );
    expect(root.querySelector('img')).toHaveClass(
      `${block}__native`,
      `${block}__native-loading`,
      `${block}__native-clickable`,
    );
    expect(root.lastElementChild).toHaveClass(
      `${block}-button-list__content`,
      `${block}-button-list__column`,
    );
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(
          <TestProvider>
            <MessageImageGrid>
              <MessageImage
                src="a.png"
                buttons={
                  <MessageImageButtons>
                    <MessageImageButton zone>Button</MessageImageButton>
                  </MessageImageButtons>
                }
              />
            </MessageImageGrid>
          </TestProvider>,
        ),
      );

      expect(html).toContain(`${block}__skeleton`);
      expect(sheet.getStyleTags()).not.toMatch(
        /min-content|image-orientation|minmax|column-reverse/,
      );
    } finally {
      sheet.seal();
    }
  });
});
