import { describe, test, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { customRender, TestProvider } from '@/ui/tests';
import { getStyledCss } from '@/ui/tests/styled-css';
import { ThemeCards } from './index';
import classes from './styles.module.scss';
import cardClasses from './theme-card/styles.module.scss';

const isChecked = (title: string) =>
  screen.getByText(title).closest('button')!.querySelector('input')!.checked;

describe('ThemeCards', () => {
  afterEach(() => {
    cleanup();
  });

  test('follows initialChecked and calls the latest onChange', () => {
    const first = vi.fn();
    const second = vi.fn();

    const { rerender } = customRender(
      <ThemeCards
        titleDark="Dark"
        titleLight="Light"
        titleSystem="System"
        initialChecked="dark"
        onChange={first}
      />,
    );

    expect(isChecked('Dark')).toBe(true);

    rerender(
      <TestProvider>
        <ThemeCards
          titleDark="Dark"
          titleLight="Light"
          titleSystem="System"
          initialChecked="light"
          onChange={second}
        />
      </TestProvider>,
    );

    expect(isChecked('Light')).toBe(true);
    expect(isChecked('Dark')).toBe(false);

    fireEvent.click(screen.getByText('System'));

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith('system');
    expect(isChecked('System')).toBe(true);
  });

  test('renders the classes of the SCSS modules', () => {
    expect(classes).toEqual({ root: 'bh-theme-cards' });
    expect(cardClasses).toEqual({
      root: 'bh-theme-cards-theme-card',
      topbar: 'bh-theme-cards-theme-card__topbar',
      title: 'bh-theme-cards-theme-card__title',
      image: 'bh-theme-cards-theme-card__image',
    });

    const { container } = customRender(
      <ThemeCards
        titleDark="Dark"
        titleLight="Light"
        titleSystem="System"
      />,
    );
    const root = container.querySelector('.bh-theme-cards')!;
    const cards = [...root.children];

    expect(root.className).toBe('bh-theme-cards');
    expect(cards.map(({ tagName, className }) => [tagName, className])).toEqual(
      Array(3).fill(['BUTTON', 'bh-theme-cards-theme-card']),
    );
    // As before: a button without a type.
    expect(cards[0]).not.toHaveAttribute('type');
    const [topbar, image] = cards[0].children;
    expect(topbar.className).toBe('bh-theme-cards-theme-card__topbar');
    expect(topbar.children[0]).toHaveClass('bh-radio');
    expect(topbar.children[1].className).toBe(
      'bh-theme-cards-theme-card__title',
    );
    expect(screen.getByText('Dark')).toHaveClass(
      'bh-typography__body-m-medium',
    );
    expect(image.getAttribute('class')).toBe(
      'bh-image bh-theme-cards-theme-card__image',
    );
    expect(image).toHaveAttribute('alt', 'theme-dark');
  });

  test('the system card shows the picture of the system theme', () => {
    const getSources = (isSystemDark: boolean) => {
      const { container } = customRender(
        <ThemeCards isSystemDark={isSystemDark} />,
      );
      const sources = [...container.querySelectorAll('img')].map((img) =>
        img.getAttribute('src'),
      );
      cleanup();
      return sources;
    };
    const [dark, light, systemDark] = getSources(true);

    expect(dark).not.toBe(light);
    expect(systemDark).toBe(dark);
    expect(getSources(false)[2]).toBe(light);
  });

  test('the icons take the text color of the current theme from CSS', () => {
    const { container } = customRender(<ThemeCards />);
    const icons = [...container.querySelectorAll<SVGElement>('svg')];

    expect(icons).toHaveLength(3);
    icons.forEach((icon) =>
      expect(icon.style.color).toBe('var(--bothub-colors-base-white)'),
    );
  });

  test('a click on the radio itself is not a click on the card', () => {
    const onChange = vi.fn();
    const { container } = customRender(<ThemeCards onChange={onChange} />);

    fireEvent.click(container.querySelector('input')!);
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(container.querySelector('button')!);
    expect(onChange).toHaveBeenCalledExactlyOnceWith('dark');
  });

  test('renders no styled-components CSS', () => {
    expect(getStyledCss(<ThemeCards />)).toBe('');
  });
});
