import path from 'path';
import postcss from 'postcss';
import { describe, test, expect, afterEach, beforeEach, vi } from 'vitest';
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { customRender } from '@/ui/tests';
import { scaleValue } from '@/ui/styles/scale/static';
import { MenuDropdown } from './index';
import { MenuDropdownNav, MenuDropdownNavLink } from './nav';
import classes from './styles.module.scss';
import linkClasses from './nav/link/styles.module.scss';

const compileModule = async () => {
  const { compileScss } = await import('../../../build/scss');
  const { css: cssText } = await compileScss(
    path.join(__dirname, 'styles.module.scss'),
    path.resolve(__dirname, '../..'),
  );
  return cssText;
};

describe('MenuDropdown', () => {
  beforeEach(() => {
    // jsdom has no ResizeObserver, the scrollbar needs it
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
    vi.restoreAllMocks();
  });

  test('listens for outside clicks only while open', async () => {
    const addEventListener = vi.spyOn(document, 'addEventListener');
    customRender(
      <>
        <MenuDropdown>Menu content</MenuDropdown>
        <span>Outside</span>
      </>,
    );

    const outsideListeners = () =>
      addEventListener.mock.calls.filter(
        ([type]) => type === 'mousedown' || type === 'click',
      ).length;
    expect(outsideListeners()).toBe(0);

    const toggle = screen.getByRole('button');
    fireEvent.click(toggle);
    expect(screen.queryByText('Menu content')).not.toBeNull();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(outsideListeners()).toBeGreaterThan(0);

    fireEvent.mouseDown(screen.getByText('Outside'));
    await waitFor(() => expect(screen.queryByText('Menu content')).toBeNull());
  });

  test('the classes are those of the SCSS modules', () => {
    expect(Object.entries(classes)).toEqual(
      Object.keys(classes).map((name) => [name, `bh-menu-dropdown__${name}`]),
    );
    expect(Object.entries(linkClasses)).toEqual(
      Object.keys(linkClasses).map((name) => [
        name,
        name === 'root'
          ? 'bh-menu-dropdown-nav-link'
          : `bh-menu-dropdown-nav-link__${name}`,
      ]),
    );
  });

  test('renders the toggle, then the block with the nav when open', () => {
    const { container } = customRender(
      <MenuDropdown
        className="custom"
        style={{ marginTop: 4 }}
        data-testid="dropdown"
        $isAdmin
      >
        <MenuDropdownNav data-testid="nav">
          <MenuDropdownNavLink
            active
            href="#one"
          >
            One
          </MenuDropdownNavLink>
          <MenuDropdownNavLink
            className="link"
            to="/two"
          >
            Two
          </MenuDropdownNavLink>
        </MenuDropdownNav>
      </MenuDropdown>,
    );
    const root = screen.getByTestId('dropdown');
    const toggle = screen.getByRole('button');

    expect(root).toBe(container.firstElementChild);
    expect(root.tagName).toBe('DIV');
    expect(root.getAttribute('class')).toBe('custom');
    expect(root.style.marginTop).toBe('4px');
    expect(root.hasAttribute('$isAdmin')).toBe(false);
    expect(toggle).toHaveClass('bh-button', 'bh-menu-dropdown__toggle-button');

    fireEvent.click(toggle);
    const block = root.lastElementChild as HTMLElement;
    const scrollbar = block.firstElementChild as HTMLElement;

    expect(block.getAttribute('class')).toBe('bh-menu-dropdown__block');
    // react-spring animates the block inline.
    expect(block.style.opacity).not.toBe('');
    expect(scrollbar).toHaveClass(
      'bh-scrollbar',
      'bh-scrollbar__secondary',
      'bh-menu-dropdown__scrollbar',
    );
    expect(scrollbar.firstElementChild!.tagName).toBe('DIV');
    expect(scrollbar.firstElementChild!.hasAttribute('class')).toBe(false);

    const nav = screen.getByTestId('nav');
    expect(nav.tagName).toBe('NAV');
    expect(nav.getAttribute('class')).toBe('bh-menu-dropdown__nav');

    const [one, two] = Array.from(nav.children) as HTMLElement[];
    expect(one.tagName).toBe('A');
    expect(one.getAttribute('href')).toBe('#one');
    expect(one.getAttribute('class')).toBe('bh-menu-dropdown-nav-link');
    expect(two.getAttribute('class')).toBe(
      'bh-menu-dropdown-nav-link bh-menu-dropdown-nav-link__inactive link',
    );
    expect(two.getAttribute('to')).toBe('/two');
    expect(two.lastElementChild).toHaveClass(
      'bh-typography',
      'bh-typography__body-m-medium',
    );

    // A link closes the dropdown.
    fireEvent.click(two);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  test('a link renders `as` with `to`', () => {
    const RouterLink = ({
      to,
      children,
      ...props
    }: React.ComponentProps<'a'> & { to?: string }) => (
      <a
        {...props}
        href={to}
        data-router
      >
        {children}
      </a>
    );
    customRender(
      <MenuDropdownNavLink
        as={RouterLink}
        to="/one"
        className="custom"
      >
        One
      </MenuDropdownNavLink>,
    );
    const link = screen.getByText('One').closest('a')!;

    expect(link.getAttribute('href')).toBe('/one');
    expect(link).toHaveAttribute('data-router');
    expect(link).toHaveClass('bh-menu-dropdown-nav-link', 'custom');
  });

  test('the block moves at the dashboard tablet width', async () => {
    const media: Record<string, string[]> = {};
    postcss.parse(await compileModule()).walkDecls('right', (decl) => {
      const parent = decl.parent?.parent as postcss.AtRule | undefined;
      const key = parent?.type === 'atrule' ? parent.params : '';
      media[key] = [...(media[key] ?? []), decl.value];
    });

    expect(media).toEqual({
      '': [scaleValue('right', '9px')],
      '(max-width: 1060px)': [scaleValue('right', '7px')],
    });
  });
});
