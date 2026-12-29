import path from 'path';
import { describe, test, expect, afterEach, beforeEach, vi } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import postcss from 'postcss';
import { ServerStyleSheet, styled } from 'styled-components';
import { customRender } from '@/ui/tests';
import { Tab, Tabs, TabStyled, TabText } from './index';
import classes from './styles.module.scss';
import listClasses from './list/styles.module.scss';
// The build pipeline of the package, the one Storybook and Vitest run too.
// eslint-disable-next-line import/no-relative-packages
import { compileScss } from '../../../build/scss';

const srcPath = path.resolve(__dirname, '../..');

const expectModuleClasses = (
  moduleClasses: Readonly<Record<string, string>>,
  block: string,
) =>
  expect(Object.entries(moduleClasses)).toEqual(
    Object.keys(moduleClasses).map((name) => [
      name,
      name === 'root' ? block : `${block}__${name}`,
    ]),
  );

/** The media queries of a compiled module, normalized like stylis. */
const readMediaQueries = (cssText: string): Record<string, string[]> => {
  const queries: Record<string, string[]> = {};
  postcss.parse(cssText).walkAtRules('media', (atRule) => {
    atRule.walkRules((rule) => {
      queries[rule.selector] = [
        ...(queries[rule.selector] ?? []),
        atRule.params.replace(/\s*:\s*/g, ': '),
      ];
    });
  });
  return queries;
};

describe('Tab', () => {
  beforeEach(() => {
    // jsdom has no ResizeObserver, the scrollbar of Tabs needs it
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}

        unobserve() {}

        disconnect() {}
      },
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  test('does not submit a surrounding form and exposes its state', () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    customRender(
      <form onSubmit={onSubmit}>
        <Tab active>Active</Tab>
      </form>,
    );
    const tab = screen.getByRole('button');

    expect(tab.getAttribute('type')).toBe('button');
    expect(tab.getAttribute('aria-pressed')).toBe('true');

    fireEvent.click(tab);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('the classes are those of the SCSS modules', () => {
    expectModuleClasses(classes, 'bh-tab');
    expectModuleClasses(listClasses, 'bh-tab-list');
  });

  test('active is a class, of the button and of a string child', () => {
    const onClick = vi.fn();
    const { container } = customRender(
      <>
        <Tab onClick={onClick}>Inactive</Tab>
        <Tab
          active
          className="custom"
        >
          Active
        </Tab>
        <Tab>
          <i>node</i>
        </Tab>
      </>,
    );
    const [inactive, active, node] = Array.from(container.children);

    expect(inactive.className).toBe('bh-tab bh-tab__inactive');
    expect(inactive.getAttribute('aria-pressed')).toBe('false');
    expect(inactive.firstElementChild!.className).toBe(
      'bh-typography bh-typography__left bh-typography__body-m-semibold bh-tab__text',
    );
    expect(active.className).toBe('bh-tab bh-tab__active custom');
    expect(active.firstElementChild!.className).toContain(
      'bh-tab__text bh-tab__text-active',
    );
    expect(node.innerHTML).toBe('<i>node</i>');

    fireEvent.click(inactive);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test('the text classes come after the Typography CSS', () => {
    const { getByText } = customRender(
      <>
        <Tab>inactive</Tab>
        <Tab active>active</Tab>
      </>,
    );

    expect(getComputedStyle(getByText('inactive')).color).toBe(
      'var(--bothub-colors-base-white)',
    );
    expect(getComputedStyle(getByText('active')).color).toBe(
      'var(--bothub-default-colors-base-white)',
    );
  });

  test('only an inactive tab reacts to the pointer; the tablet padding', async () => {
    const { css: compiled } = await compileScss(
      path.join(srcPath, 'components/tab/styles.module.scss'),
      srcPath,
    );
    const selectors: string[] = [];
    postcss.parse(compiled).walkRules((rule) => {
      selectors.push(rule.selector);
    });

    expect(selectors.filter((selector) => selector.includes(':'))).toEqual([
      'button.bh-tab:focus-visible',
      '.bh-tab__inactive:hover',
      '.bh-tab__inactive:active',
    ]);
    // `adaptive({ merge: true, tablet })`.
    expect(readMediaQueries(compiled)).toEqual({
      '.bh-tab': ['(max-width: 1060px)'],
    });
  });

  test('Tabs: the list on a desktop, the scrollbar on a phone', async () => {
    const { container } = customRender(
      <Tabs className="custom">
        <Tab active>One</Tab>
        <Tab>Two</Tab>
      </Tabs>,
    );
    const root = container.firstElementChild!;
    const [desktop, mobile] = Array.from(root.children);
    const scrollbar = mobile.firstElementChild!;

    expect(root.className).toBe('bh-tab-list custom');
    expect(desktop.className).toBe('bh-tab-list__desktop');
    expect(desktop.querySelectorAll('button')).toHaveLength(2);
    expect(mobile.className).toBe('bh-tab-list__mobile');
    expect(scrollbar.className).toBe('bh-scrollbar__wrapper');
    expect(scrollbar.firstElementChild).toHaveClass(
      'bh-scrollbar',
      'bh-scrollbar__secondary',
    );
    expect(
      scrollbar.querySelector('.bh-tab-list__content')!.children,
    ).toHaveLength(2);

    const { css: compiled } = await compileScss(
      path.join(srcPath, 'components/tab/list/styles.module.scss'),
      srcPath,
    );
    // `adaptive({ merge: true, desktop, mobile })`.
    expect(readMediaQueries(compiled)).toEqual({
      '.bh-tab-list__desktop': ['(max-width: 550px)'],
      '.bh-tab-list__mobile': ['(max-width: 550px)'],
    });
    expect(compiled).toContain(
      '--bothub-tab-list-shadow-color: var(--bothub-colors-base-black)',
    );
  });

  test('legacy styled parts render the tab classes', () => {
    const { container } = customRender(
      <>
        <TabStyled $active>
          <TabText $active>active</TabText>
        </TabStyled>
        <TabStyled $active={false}>
          <TabText $active={false}>inactive</TabText>
        </TabStyled>
      </>,
    );
    const [active, inactive] = Array.from(container.children);

    expect(active.tagName).toBe('BUTTON');
    expect(active).toHaveClass('bh-tab', 'bh-tab__active');
    expect(active.firstElementChild).toHaveClass(
      'bh-typography__body-m-semibold',
      'bh-tab__text',
      'bh-tab__text-active',
    );
    expect(inactive).toHaveClass('bh-tab', 'bh-tab__inactive');
    expect(inactive.firstElementChild).toHaveClass('bh-tab__text');
    expect(inactive.firstElementChild).not.toHaveClass('bh-tab__text-active');
  });

  test('a styled() wrapper adds its class', () => {
    const Wrapped = styled(Tab)`
      padding: 0px;
    `;
    const { container } = customRender(<Wrapped active>text</Wrapped>);
    const button = container.firstElementChild!;

    expect(button).toHaveClass('bh-tab', 'bh-tab__active');
    expect(button.classList.length).toBeGreaterThan(2);
  });

  test('styled-components renders no CSS for Tab and Tabs', () => {
    const sheet = new ServerStyleSheet();
    try {
      renderToString(
        sheet.collectStyles(
          <Tabs>
            <Tab active>One</Tab>
            <Tab>
              <span>Two</span>
            </Tab>
          </Tabs>,
        ),
      );

      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
