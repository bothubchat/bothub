import { describe, test, expect, afterEach, beforeAll, vi } from 'vitest';
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import {
  ServerStyleSheet,
  ThemeProvider as StyledThemeProvider,
} from 'styled-components';
import { customRender } from '@/ui/tests';
import { standardDark } from '@/ui/theme';
import { LangSwitcher, LangSwitcherProps } from './index';
import classes from './styles.module.scss';

const props: LangSwitcherProps = {
  lang: { label: 'Language:', value: 'RU' },
  region: { label: 'Region:', value: 'RU' },
  dataRegions: [
    { value: 'RU', label: 'Russia' },
    { value: 'KZ', label: 'Kazakhstan' },
  ],
  dataLanguages: [
    { value: 'RU', label: 'Russian' },
    { value: 'EN', label: 'English' },
  ],
  onChange: () => {},
};

const countClickListeners = (spy: ReturnType<typeof vi.spyOn>) =>
  spy.mock.calls.filter(([type]: unknown[]) => type === 'click').length;

describe('LangSwitcher', () => {
  beforeAll(() => {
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
    vi.restoreAllMocks();
  });

  test('listens to document clicks only while open', async () => {
    const documentSpy = vi.spyOn(document, 'addEventListener');

    customRender(<LangSwitcher {...props} />);
    expect(countClickListeners(documentSpy)).toBe(0);

    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByText('Language:')).not.toBeNull();
    expect(countClickListeners(documentSpy)).toBe(1);

    fireEvent.click(document.body);
    await waitFor(() => expect(screen.queryByText('Language:')).toBeNull());
  });

  test('renders the dropdown without a list element', () => {
    const { container } = customRender(<LangSwitcher {...props} />);

    fireEvent.click(screen.getByRole('button'));

    expect(container.querySelector('ul')).toBeNull();
  });

  test('changes the language from the inner select', () => {
    const onChange = vi.fn();

    customRender(
      <LangSwitcher
        {...props}
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByRole('button'));
    fireEvent.click(document.querySelector('[data-test="lang-select"]')!);
    fireEvent.click(document.querySelector('[data-test="English"]')!);

    expect(onChange).toHaveBeenCalledWith({ lang: 'EN', region: 'RU' });
  });

  test('the classes are those of the SCSS module', () => {
    expect(classes).toEqual({
      root: 'bh-lang-switcher',
      list: 'bh-lang-switcher__list',
      item: 'bh-lang-switcher__item',
      label: 'bh-lang-switcher__label',
      input: 'bh-lang-switcher__input',
      button: 'bh-lang-switcher__button',
      icon: 'bh-lang-switcher__icon',
      'icon-open': 'bh-lang-switcher__icon-open',
    });
  });

  test('renders plain elements with the module classes', () => {
    const { container } = customRender(<LangSwitcher {...props} />);
    const root = container.firstElementChild!;
    const button = screen.getByRole('button');
    const icon = button.querySelector('.bh-lang-switcher__icon')!;

    expect(root.getAttribute('class')).toBe('bh-lang-switcher');
    expect(button).toHaveClass(
      'bh-button',
      'bh-button__text',
      'bh-lang-switcher__button',
    );
    expect(button.querySelector('.bh-lang-switcher__item')).toHaveClass(
      'bh-typography__body-m-semibold',
    );
    expect(icon).toHaveClass('bh-icon');
    expect(icon).not.toHaveClass('bh-lang-switcher__icon-open');

    fireEvent.click(button);

    expect(icon).toHaveClass('bh-lang-switcher__icon-open');
    const list = root.children[1];
    expect(list.getAttribute('class')).toBe('bh-lang-switcher__list');
    // The opacity and scale of the animation stay inline
    expect(list.getAttribute('style')).toMatch(/opacity/);
    expect(screen.getByText('Language:')).toHaveClass(
      'bh-typography__body-s-medium',
      'bh-lang-switcher__label',
    );
    const selects = list.querySelectorAll('.bh-lang-switcher__input');
    expect(selects).toHaveLength(2);
    selects.forEach((select) =>
      expect(select.getAttribute('class')).toBe(
        'bh-select-field bh-select-field__limited-width bh-lang-switcher__input',
      ),
    );
  });

  test('renders no styled-components CSS', () => {
    const sheet = new ServerStyleSheet();
    try {
      renderToString(
        sheet.collectStyles(
          <StyledThemeProvider theme={standardDark}>
            <LangSwitcher {...props} />
          </StyledThemeProvider>,
        ),
      );
      expect(sheet.getStyleTags()).toBe('');
    } finally {
      sheet.seal();
    }
  });
});
