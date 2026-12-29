import { createRef } from 'react';
import { describe, test, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { css, ServerStyleSheet, styled } from 'styled-components';
import { customRender, TestProvider } from '@/ui/tests';
import {
  getFileKind,
  MessageFile,
  MessageFileInfo,
  MessageFileName,
  MessageFilePreview,
  MessageFiles,
  MessageFileSize,
  MessageFileStyled,
  MessageFileTile,
} from '.';
import classes from './styles.module.scss';
import { messageFileTints } from './tints';

describe('getFileKind', () => {
  test('labels a file with its extension in capitals', () => {
    expect(getFileKind('dogovor_arendy.pdf').label).toBe('PDF');
    expect(getFileKind('Report.DOCX').label).toBe('DOCX');
  });

  test('gives the known document types their own colors', () => {
    const pdf = getFileKind('a.pdf').tint;
    const word = getFileKind('a.docx').tint;
    const table = getFileKind('a.xlsx').tint;

    expect(new Set([pdf, word, table]).size).toBe(3);
    expect(getFileKind('a.doc').tint).toBe(word);
    expect(getFileKind('a.csv').tint).toBe(table);
  });

  test('keeps a long extension within the tile', () => {
    expect(getFileKind('archive.torrent').label).toBe('TORR');
  });

  test('falls back to a neutral tile without an extension', () => {
    const unknown = getFileKind('README');

    expect(unknown.label).toBe('FILE');
    expect(unknown.tint).toBe(getFileKind('notes.md').tint);
  });
});

describe('MessageFile', () => {
  afterEach(() => {
    cleanup();
  });

  test('shows the type, the name and the size of a file', () => {
    customRender(
      <MessageFile
        name="dogovor_arendy.pdf"
        size="2,4 МБ"
        href="#"
      />,
    );

    const link = screen.getByRole('link');

    expect(link.textContent).toBe('PDFdogovor_arendy.pdf2,4 МБ');
  });

  // По хвосту имени и расширению файл узнают
  test('shows the end of a long name', () => {
    const name = `${'a'.repeat(40)}-final.pdf`;
    customRender(
      <MessageFile
        name={name}
        size="1 КБ"
      />,
    );

    expect(screen.getByText(`...${name.slice(-32)}`)).not.toBeNull();
  });

  test('puts custom content into the tile instead of the type', () => {
    const { container } = customRender(
      <MessageFile
        icon={<svg data-testid="own-icon" />}
        name="reference.png"
        size="1024 × 1024"
      />,
    );

    expect(container.querySelector('[data-testid="own-icon"]')).not.toBeNull();
    expect(container.textContent).toBe('reference.png1024 × 1024');
  });

  // Картинка в сообщении пользователя — миниатюра, а не плитка с расширением
  test('shows a thumbnail of an image instead of the type tile', () => {
    const { container } = customRender(
      <MessageFile
        preview="https://cdn.test/reference.png"
        name="reference.png"
        size="1024 × 1024"
      />,
    );

    expect(container.querySelector('img')?.getAttribute('src')).toBe(
      'https://cdn.test/reference.png',
    );
    expect(container.textContent).toBe('reference.png1024 × 1024');
  });

  test('renders the classes of the SCSS module', () => {
    expect(Object.keys(classes)).toEqual([
      'root',
      'with-preview',
      'tile',
      'tile-pdf',
      'tile-document',
      'tile-table',
      'tile-slides',
      'tile-other',
      'preview',
      'info',
      'name',
      'size',
      'files',
    ]);

    customRender(
      <MessageFile
        name="dogovor.pdf"
        size="1 КБ"
        href="#"
      />,
    );
    const link = screen.getByRole('link');
    const [tile, info] = Array.from(link.children);

    expect(link.className).toBe('bh-message-file');
    expect(tile.className).toBe(
      'bh-message-file__tile bh-message-file__tile-pdf',
    );
    expect(tile.getAttribute('aria-hidden')).toBe('true');
    expect(info.className).toBe('bh-message-file__info');
    expect(screen.getByText('dogovor.pdf').className).toBe(
      'bh-message-file__name',
    );
    expect(screen.getByText('1 КБ').className).toBe('bh-message-file__size');
  });

  test('the type of a file is a class of its tile, without an inline style', () => {
    const tiles = {
      'a.pdf': 'tile-pdf',
      'a.docx': 'tile-document',
      'a.xlsx': 'tile-table',
      'a.pptx': 'tile-slides',
      README: 'tile-other',
    } as const;
    Object.entries(tiles).forEach(([name, tileClass]) => {
      const { container } = customRender(
        <MessageFile
          name={name}
          size="1 КБ"
        />,
      );
      const tile = container.querySelector(`.${classes.tile}`)!;

      expect(tile, name).toHaveClass(classes[tileClass]);
      expect(tile.hasAttribute('style'), name).toBe(false);
      cleanup();
    });
    // Every type has one.
    expect(Object.keys(tiles)).toHaveLength(
      Object.keys(messageFileTints).length,
    );
  });

  test('a file with a preview has its class', () => {
    const { container } = customRender(
      <MessageFile
        preview="https://cdn.test/reference.png"
        name="reference.png"
        size="1 КБ"
      />,
    );

    expect(container.firstElementChild?.className).toBe(
      'bh-message-file bh-message-file__with-preview',
    );
    expect(container.querySelector('img')).toHaveClass(
      'bh-message-file__preview',
    );
  });

  test('passes className, style, ref and the props of the link', () => {
    const ref = createRef<HTMLAnchorElement>();
    const onClick = vi.fn((event: React.MouseEvent) => event.preventDefault());
    customRender(
      <MessageFile
        ref={ref}
        className="custom"
        style={{ opacity: 0.5 }}
        target="_blank"
        href="#"
        onClick={onClick}
        name="a.pdf"
        size="1 КБ"
      />,
    );
    const link = screen.getByRole('link');
    fireEvent.click(link);

    expect(ref.current).toBe(link);
    expect(link.className).toBe('bh-message-file custom');
    expect(link.style.opacity).toBe('0.5');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test('a styled() wrapper styles the file, `forwardedAs` picks its element', () => {
    const Wrapped = styled(MessageFile)`
      max-width: 180px;
    `;
    customRender(
      <Wrapped
        forwardedAs="button"
        name="a.pdf"
        size="1 КБ"
      />,
    );
    const button = screen.getByRole('button');

    expect(button).toHaveClass('bh-message-file');
    expect(button.classList.length).toBeGreaterThan(1);
    expect(getComputedStyle(button).maxWidth).toBe('180px');
  });

  test('the exported parts add the classes, their ids are the classes', () => {
    const { container } = customRender(
      <MessageFiles data-testid="files">
        <MessageFileStyled
          $withPreview
          href="#"
        >
          <MessageFileTile
            $tint="#00BCD4"
            style={{ opacity: 0.5 }}
          >
            RAW
          </MessageFileTile>
          <MessageFileTile $tint={messageFileTints.pdf}>PDF</MessageFileTile>
          <MessageFilePreview alt="preview" />
          <MessageFileInfo>
            <MessageFileName $variant="user">name</MessageFileName>
            <MessageFileSize $color="green">size</MessageFileSize>
          </MessageFileInfo>
        </MessageFileStyled>
      </MessageFiles>,
    );

    expect(screen.getByTestId('files')).toHaveClass('bh-message-file__files');
    expect(screen.getByRole('link')).toHaveClass(
      'bh-message-file',
      'bh-message-file__with-preview',
    );
    // Another tint is set inline, next to the style of the app.
    expect(screen.getByText('RAW')).toHaveClass('bh-message-file__tile');
    expect(
      screen
        .getByText('RAW')
        .style.getPropertyValue('--bothub-message-file-tint'),
    ).toBe('#00BCD4');
    expect(screen.getByText('RAW').style.opacity).toBe('0.5');
    expect(screen.getByText('PDF')).toHaveClass('bh-message-file__tile-pdf');
    expect(screen.getByText('PDF').hasAttribute('style')).toBe(false);
    expect(screen.getByRole('img')).toHaveClass('bh-message-file__preview');
    expect(screen.getByText('name')).toHaveClass('bh-message-file__name');
    expect(screen.getByText('size')).toHaveClass('bh-message-file__size');
    expect(container.querySelector('[class*="$"]')).toBeNull();
    // `${Part}` selects what MessageFile renders too.
    expect(
      css`
        ${MessageFiles} ${MessageFileStyled} ${MessageFileTile} {
          color: red;
        }
        ${MessageFileInfo} ${MessageFileName} ${MessageFileSize} {
          color: red;
        }
        ${MessageFilePreview} {
          color: red;
        }
      `
        .join('')
        .match(/\.bh-[\w-]+/g),
    ).toEqual([
      '.bh-message-file__files',
      '.bh-message-file',
      '.bh-message-file__tile',
      '.bh-message-file__info',
      '.bh-message-file__name',
      '.bh-message-file__size',
      '.bh-message-file__preview',
    ]);
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(
          <TestProvider>
            <MessageFiles>
              <MessageFile
                name="a.pdf"
                size="1 КБ"
              />
            </MessageFiles>
          </TestProvider>,
        ),
      );

      expect(html).toContain('bh-message-file__tile-pdf');
      expect(sheet.getStyleTags()).not.toMatch(
        /color-mix|fit-content|align-items:\s*inherit/,
      );
    } finally {
      sheet.seal();
    }
  });
});
