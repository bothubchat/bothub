import path from 'path';
import postcss from 'postcss';
import { createRef } from 'react';
import { describe, test, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { css, ServerStyleSheet, styled } from 'styled-components';
import { customRender, TestProvider } from '@/ui/tests';
import {
  UploadedFile,
  UploadedFileStatus,
  UploadedFileStatusChip,
  UploadedFileStatusChipText,
} from './index';
import classes from './styles.module.scss';

const getProgressBar = (container: HTMLElement) =>
  container.querySelector('.bh-progress') as HTMLElement;

describe('UploadedFile', () => {
  afterEach(() => {
    cleanup();
  });

  test('renders the classes of the SCSS module', () => {
    expect(Object.keys(classes)).toEqual([
      'root',
      'primary',
      'secondary',
      'full-width',
      'header',
      'icon',
      'info',
      'size',
      'actions',
      'status-chip',
      'status-chip-text',
      'status-chip-text-done',
      'status-chip-text-error',
      'delete-button',
      'close-icon',
      'footer',
      'progress-bar',
      'progress-bar-primary',
      'progress-bar-paused',
      'progress-bar-error',
      'loader-icon-light',
      'progress-value',
      'progress-value-max',
      'progress-value-error',
    ]);

    const { container } = customRender(
      <UploadedFile
        className="custom"
        filename="file.xls"
        sizeInBytes={2048}
        progress={30}
        doneLabel="Done"
        onDelete={() => {}}
      />,
    );
    const root = container.firstElementChild as HTMLElement;
    const [header, footer] = Array.from(root.children);
    const [icon, info, actions] = Array.from(header.children);

    expect(root.getAttribute('class')).toBe(
      'bh-uploaded-file bh-uploaded-file__primary custom',
    );
    expect(header).toHaveClass('bh-uploaded-file__header');
    expect(icon).toHaveClass('bh-uploaded-file__icon');
    expect(info).toHaveClass('bh-uploaded-file__info');
    expect(info.lastElementChild).toHaveClass(
      'bh-typography__body-xs-medium',
      'bh-uploaded-file__size',
    );
    expect(actions).toHaveClass('bh-uploaded-file__actions');
    expect(screen.getByText('Done').parentElement).toHaveClass(
      'bh-uploaded-file__status-chip',
    );
    expect(screen.getByText('Done').getAttribute('class')).toContain(
      'bh-uploaded-file__status-chip-text bh-uploaded-file__status-chip-text-done',
    );
    const deleteButton = actions.lastElementChild as HTMLButtonElement;
    expect(deleteButton).toHaveClass(
      'bh-button',
      'bh-uploaded-file__delete-button',
    );
    expect(deleteButton.querySelector('svg')).toHaveClass(
      'bh-uploaded-file__close-icon',
    );
    expect(footer).toHaveClass('bh-uploaded-file__footer');
    expect(getProgressBar(container).getAttribute('class')).toBe(
      'bh-progress bh-uploaded-file__progress-bar bh-uploaded-file__progress-bar-primary',
    );
    expect(screen.getByText('30%').getAttribute('class')).toContain(
      'bh-typography__body-s-medium bh-uploaded-file__progress-value',
    );
  });

  test('the variant, fullWidth and the status are classes', () => {
    const statuses: UploadedFileStatus[] = [
      'in-progress',
      'paused',
      'done',
      'error',
    ];
    statuses.forEach((status) => {
      const { container } = customRender(
        <UploadedFile
          variant="secondary"
          fullWidth
          filename="file.xls"
          progress={100}
          status={status}
          errorLabel="Error"
        />,
      );
      const root = container.firstElementChild as HTMLElement;

      expect(root.getAttribute('class')).toBe(
        'bh-uploaded-file bh-uploaded-file__secondary bh-uploaded-file__full-width',
      );
      expect(getProgressBar(container).getAttribute('class')).toBe(
        [
          'bh-progress bh-uploaded-file__progress-bar',
          status === 'paused' && 'bh-uploaded-file__progress-bar-paused',
          status === 'error' && 'bh-uploaded-file__progress-bar-error',
        ]
          .filter(Boolean)
          .join(' '),
      );
      expect(screen.getByText('100%').getAttribute('class')).toContain(
        status === 'error'
          ? 'bh-uploaded-file__progress-value bh-uploaded-file__progress-value-max bh-uploaded-file__progress-value-error'
          : 'bh-uploaded-file__progress-value bh-uploaded-file__progress-value-max',
      );
      if (status === 'error') {
        expect(screen.getByText('Error').getAttribute('class')).toContain(
          'bh-uploaded-file__status-chip-text-error',
        );
      }
      cleanup();
    });
  });

  test('the loader of a loading secondary file has the light class in the light mode', () => {
    const { container } = customRender(
      <UploadedFile
        variant="secondary"
        filename="file.xls"
        progress={30}
        loading
      />,
    );
    const loader = container.querySelector(
      '.bh-uploaded-file__footer > svg',
    ) as SVGElement;

    expect(loader).toHaveClass('bh-icon');
    expect(loader).not.toHaveClass('bh-uploaded-file__loader-icon-light');
    expect(screen.queryByText('30%')).toBeNull();
    cleanup();

    const light = customRender(
      <UploadedFile
        variant="secondary"
        filename="file.xls"
        progress={30}
        loading
      />,
      { providerProps: { children: null, theme: { mode: 'light' } } },
    );
    expect(
      light.container.querySelector('.bh-uploaded-file__footer > svg'),
    ).toHaveClass('bh-uploaded-file__loader-icon-light');
  });

  test('forwards the ref, the buttons call their handlers', () => {
    const ref = createRef<HTMLDivElement>();
    const onPause = vi.fn();
    const onDelete = vi.fn();
    const { container } = customRender(
      <UploadedFile
        ref={ref}
        filename="file.xls"
        sizeInBytes={1}
        progress={30}
        status="in-progress"
        onPause={onPause}
        onDelete={{ action: onDelete, disabled: true }}
      />,
    );
    const [pause, remove] = Array.from(container.querySelectorAll('button'));

    expect(ref.current).toBe(container.firstElementChild);
    fireEvent.click(pause);
    expect(onPause).toHaveBeenCalledTimes(1);
    expect(remove).toBeDisabled();
    expect(remove).toHaveClass('bh-uploaded-file__delete-button');
  });

  test('a styled() wrapper styles the file', () => {
    const Wrapped = styled(UploadedFile)`
      background-color: red;
    `;
    const { container } = customRender(
      <Wrapped
        filename="file.xls"
        sizeInBytes={1}
        progress={30}
      />,
    );

    expect(container.firstElementChild).toHaveClass('bh-uploaded-file');
    expect(container.firstElementChild?.classList.length).toBeGreaterThan(3);
  });

  test('the status chip parts render the classes, their ids are the classes', () => {
    const MobileHidden = styled(UploadedFileStatusChipText)`
      display: none;
    `;
    const { container } = customRender(
      <UploadedFileStatusChip>
        <UploadedFileStatusChipText $status="done">
          done
        </UploadedFileStatusChipText>
        <UploadedFileStatusChipText $status="in-progress">
          in progress
        </UploadedFileStatusChipText>
        <MobileHidden $status="error">error</MobileHidden>
      </UploadedFileStatusChip>,
    );

    expect(container.firstElementChild).toHaveClass(
      'bh-uploaded-file__status-chip',
    );
    expect(screen.getByText('done')).toHaveClass(
      'bh-typography__body-s-medium',
      'bh-uploaded-file__status-chip-text',
      'bh-uploaded-file__status-chip-text-done',
    );
    expect(screen.getByText('in progress')).not.toHaveClass(
      'bh-uploaded-file__status-chip-text-done',
      'bh-uploaded-file__status-chip-text-error',
    );
    expect(screen.getByText('error')).toHaveClass(
      'bh-uploaded-file__status-chip-text-error',
    );
    expect(
      css`
        ${UploadedFileStatusChip} ${UploadedFileStatusChipText} {
          color: red;
        }
      `.join(''),
    ).toContain(
      '.bh-uploaded-file__status-chip .bh-uploaded-file__status-chip-text',
    );
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(
          <TestProvider>
            <UploadedFile
              filename="file.xls"
              sizeInBytes={1}
              progress={30}
              status="error"
              errorLabel="Error"
              onDelete={() => {}}
            />
            <UploadedFile
              variant="secondary"
              filename="file.xls"
              progress={30}
              loading
            />
          </TestProvider>,
        ),
      );

      expect(html).toContain('bh-uploaded-file__progress-bar-error');
      expect(sheet.getStyleTags()).not.toMatch(/430px|uppercase|fit-content/);
    } finally {
      sheet.seal();
    }
  });

  test('the status rules win in the order of the former branches', async () => {
    // eslint-disable-next-line import/no-relative-packages
    const { compileScss } = await import('../../../build/scss');
    const { css: cssText } = await compileScss(
      path.join(__dirname, 'styles.module.scss'),
      path.resolve(__dirname, '../..'),
    );
    const backgrounds: string[] = [];
    const colors: string[] = [];
    postcss.parse(cssText).walkDecls((decl) => {
      const { selector } = decl.parent as postcss.Rule;
      if (selector.includes('progress-bar') && decl.prop === 'background') {
        backgrounds.push(`${selector.replace(/\s+/g, ' ')}: ${decl.value}`);
      }
      if (selector.includes('progress-value') && decl.prop === 'color') {
        colors.push(`${selector}: ${decl.value}`);
      }
    });

    expect(backgrounds).toEqual([
      '.bh-uploaded-file__progress-bar > div > div: var(--bothub-colors-gradient-elite)',
      '.bh-uploaded-file__progress-bar-primary > div > div: var(--bothub-colors-gradient-light)',
      '.bh-uploaded-file__progress-bar-paused > div > div: var(--bothub-colors-gray-scale-gray1)',
      '.bh-uploaded-file__progress-bar-error > div > div: var(--bothub-colors-critic)',
    ]);
    expect(colors).toEqual([
      '.bh-uploaded-file__progress-value: var(--bothub-colors-gray-scale-gray1)',
      '.bh-uploaded-file__progress-value-max: var(--bothub-colors-accent-primary-light)',
      '.bh-uploaded-file__progress-value-error: var(--bothub-colors-critic)',
    ]);
  });
});
