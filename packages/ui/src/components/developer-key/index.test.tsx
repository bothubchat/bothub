import path from 'path';
import postcss from 'postcss';
import { describe, test, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { css, ServerStyleSheet, styled } from 'styled-components';
import { customRender, TestProvider } from '@/ui/tests';
import {
  AddDeveloperKeyButton,
  DeveloperKey,
  DeveloperKeyList,
  DeveloperKeys,
  DeveloperKeysButtons,
  DeveloperKeysHeader,
  DeveloperKeysIcon,
  DeveloperKeysStyled,
} from './index';
import classes from './styles.module.scss';
import listClasses from './list/styles.module.scss';

const getKey = (container: HTMLElement) =>
  container.querySelector('[tabindex]') as HTMLElement;

describe('DeveloperKey', () => {
  afterEach(() => {
    cleanup();
  });

  test('renders the classes of the SCSS module', () => {
    expect(classes).toEqual({
      root: 'bh-developer-key',
      content: 'bh-developer-key__content',
      key: 'bh-developer-key__key',
      'key-skeleton': 'bh-developer-key__key-skeleton',
      'key-interactive': 'bh-developer-key__key-interactive',
      value: 'bh-developer-key__value',
      'delete-button': 'bh-developer-key__delete-button',
      'delete-button-interactive':
        'bh-developer-key__delete-button-interactive',
      'delete-button-skeleton': 'bh-developer-key__delete-button-skeleton',
    });

    const { container } = customRender(
      <DeveloperKey
        id="1"
        label="Key"
        onDelete={() => {}}
      >
        secret
      </DeveloperKey>,
    );
    const root = container.firstElementChild as HTMLElement;
    const [label, content] = Array.from(root.children);

    expect(root.getAttribute('class')).toBe('bh-developer-key');
    expect(label).toHaveClass('bh-typography__body-m-regular');
    expect(content).toHaveClass('bh-developer-key__content');
    expect(getKey(container).getAttribute('class')).toBe(
      'bh-developer-key__key bh-developer-key__key-interactive',
    );
    expect(screen.getByText('secret')).toHaveClass(
      'bh-typography__body-m-medium',
      'bh-developer-key__value',
    );
    expect(container.querySelector('button')?.getAttribute('class')).toBe(
      'bh-developer-key__delete-button bh-developer-key__delete-button-interactive',
    );
  });

  test('a skeleton has the skeleton classes and copies nothing', () => {
    const onCopy = vi.fn();
    const onDelete = vi.fn();
    const { container } = customRender(
      <DeveloperKey
        id="1"
        skeleton
        onCopy={onCopy}
        onDelete={onDelete}
      />,
    );
    const key = getKey(container);

    expect(key).toHaveClass('bh-developer-key__key-skeleton');
    expect(key).not.toHaveClass('bh-developer-key__key-interactive');
    expect(container.querySelector('button')).toHaveClass(
      'bh-developer-key__delete-button-skeleton',
    );
    expect(
      key.querySelector('.bh-developer-key__value > .bh-skeleton'),
    ).not.toBeNull();

    fireEvent.click(key);
    fireEvent.click(container.querySelector('button')!);
    expect(onCopy).not.toHaveBeenCalled();
    expect(onDelete).not.toHaveBeenCalled();
  });

  test('className and tabIndex go to the key box, a click copies it', () => {
    const onCopy = vi.fn();
    const onDelete = vi.fn();
    const { container } = customRender(
      <DeveloperKey
        id="key-1"
        className="custom"
        tabIndex={-1}
        onCopy={onCopy}
        onDelete={onDelete}
      >
        secret
      </DeveloperKey>,
    );
    const key = getKey(container);
    const iconPaths = () =>
      [...key.querySelectorAll('svg path')]
        .map((element) => element.getAttribute('d'))
        .join();
    const copyIcon = iconPaths();

    expect(key).toHaveClass('bh-developer-key__key', 'custom');
    expect(key).toHaveAttribute('tabindex', '-1');

    fireEvent.click(key);
    expect(onCopy).toHaveBeenCalledWith('secret');
    expect(iconPaths()).not.toBe(copyIcon);
    fireEvent.blur(key);
    expect(iconPaths()).toBe(copyIcon);

    fireEvent.click(container.querySelector('button')!);
    expect(onDelete).toHaveBeenCalledWith('key-1');
  });

  test('the delete button has no type attribute, like the styled button', () => {
    const { container } = customRender(
      <DeveloperKey
        id="1"
        onDelete={() => {}}
      >
        secret
      </DeveloperKey>,
    );

    expect(container.querySelector('button')).not.toHaveAttribute('type');
  });

  test('a styled() wrapper styles the key box', () => {
    const Wrapped = styled(DeveloperKey)`
      border-color: red;
    `;
    const { container } = customRender(<Wrapped id="1">secret</Wrapped>);

    expect(getKey(container)).toHaveClass('bh-developer-key__key');
    expect(getKey(container).classList.length).toBeGreaterThan(2);
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      const html = renderToString(
        sheet.collectStyles(
          <TestProvider>
            <DeveloperKey
              id="1"
              label="Key"
              onDelete={() => {}}
            >
              secret
            </DeveloperKey>
            <DeveloperKeys title="Keys">
              <DeveloperKey
                id="2"
                skeleton
              />
            </DeveloperKeys>
          </TestProvider>,
        ),
      );

      expect(html).toContain('bh-developer-key-list__items');
      expect(sheet.getStyleTags()).not.toMatch(/border-radius|ellipsis/);
    } finally {
      sheet.seal();
    }
  });
});

describe('DeveloperKeys', () => {
  afterEach(() => {
    cleanup();
  });

  test('renders the classes of the SCSS module', () => {
    expect(listClasses).toEqual({
      root: 'bh-developer-key-list',
      header: 'bh-developer-key-list__header',
      icon: 'bh-developer-key-list__icon',
      items: 'bh-developer-key-list__items',
      buttons: 'bh-developer-key-list__buttons',
    });

    const { container } = customRender(
      <DeveloperKeys
        title="Keys"
        add={<AddDeveloperKeyButton>Add</AddDeveloperKeyButton>}
      >
        <DeveloperKey id="1">secret</DeveloperKey>
      </DeveloperKeys>,
    );
    const root = container.firstElementChild as HTMLElement;
    const [header, items, buttons] = Array.from(root.children);

    expect(root).toHaveClass('bh-developer-key-list');
    expect(header).toHaveClass('bh-developer-key-list__header');
    expect(header.firstElementChild).toHaveClass(
      'bh-icon',
      'bh-icon__size-50',
      'bh-developer-key-list__icon',
    );
    expect(screen.getByText('Keys').tagName).toBe('H3');
    expect(screen.getByText('Keys')).toHaveClass('bh-typography__h2');
    expect(items).toHaveClass('bh-developer-key-list__items');
    expect(items.firstElementChild).toHaveClass('bh-developer-key');
    expect(buttons).toHaveClass('bh-developer-key-list__buttons');
    expect(buttons.firstElementChild).toHaveClass('bh-button', 'bh-button__md');
  });

  test('without children it shows `empty`, without a title no header', () => {
    const { container } = customRender(
      <DeveloperKeys empty={<span>none</span>} />,
    );
    const root = container.firstElementChild as HTMLElement;

    expect(root.children).toHaveLength(2);
    expect(root.firstElementChild?.textContent).toBe('none');
    expect(root.lastElementChild).toHaveClass('bh-developer-key-list__buttons');
  });

  test('the legacy parts render the classes, their ids are the classes', () => {
    const { container } = customRender(
      <DeveloperKeysStyled>
        <DeveloperKeysHeader>
          <DeveloperKeysIcon />
        </DeveloperKeysHeader>
        <DeveloperKeyList />
        <DeveloperKeysButtons />
      </DeveloperKeysStyled>,
    );
    const root = container.firstElementChild as HTMLElement;

    expect(root).toHaveClass('bh-developer-key-list');
    expect(root.querySelector('svg')).toHaveClass(
      'bh-icon__size-50',
      'bh-developer-key-list__icon',
    );
    expect(root.children[1]).toHaveClass('bh-developer-key-list__items');
    expect(root.children[2]).toHaveClass('bh-developer-key-list__buttons');
    expect(
      css`
        ${DeveloperKeysIcon} {
          color: red;
        }
        ${DeveloperKeyList} {
          color: red;
        }
      `.join(''),
    ).toMatch(
      /\.bh-developer-key-list__icon[\s\S]*\.bh-developer-key-list__items/,
    );
  });

  test('the margin and gap of the list are the dashboard ranges', async () => {
    // eslint-disable-next-line import/no-relative-packages
    const { compileScss } = await import('../../../build/scss');
    const { css: cssText } = await compileScss(
      path.join(__dirname, 'list/styles.module.scss'),
      path.resolve(__dirname, '../..'),
    );
    const media: string[] = [];
    postcss.parse(cssText).walkAtRules('media', (rule) => {
      media.push(rule.params);
    });

    // adaptive({ variant: 'dashboard', desktop, tablet, mobile })
    expect(media).toEqual([
      '(min-width: 1061px)',
      '(min-width: 601px) and (max-width: 1060px)',
      '(max-width: 600px)',
    ]);
  });
});
