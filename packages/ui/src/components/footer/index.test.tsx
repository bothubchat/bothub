import React from 'react';
import { describe, test, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { customRender } from '@/ui/tests';
import {
  Footer,
  FooterColumn,
  FooterColumnLabel,
  FooterLogoLink,
  FooterMobile,
  FooterNav,
  FooterNavLink,
  FooterText,
} from './index';
import classes from './styles.module.scss';

const classList = (element: Element | null) =>
  Array.from(element?.classList ?? []).filter((name) => name.startsWith('bh-'));

const footerMobileProps = {
  onMenuClick: vi.fn(),
  onChatsClick: vi.fn(),
  onAddChatClick: vi.fn(),
  onSettingsClick: vi.fn(),
  onUserClick: vi.fn(),
};

describe('Footer', () => {
  afterEach(() => {
    cleanup();
  });

  test('the classes are those of the SCSS module', () => {
    expect(classes).toEqual({
      root: 'bh-footer',
      container: 'bh-footer__container',
      'logo-link': 'bh-footer__logo-link',
      column: 'bh-footer__column',
      'column-label': 'bh-footer__column-label',
      nav: 'bh-footer__nav',
      text: 'bh-footer__text',
      'nav-link': 'bh-footer__nav-link',
      'main-column': 'bh-footer__main-column',
    });
  });

  test('the footer, its container and its first column with the logo and the nav', () => {
    const { container } = customRender(
      <Footer
        logo={<i data-testid="logo" />}
        nav={<i data-testid="nav" />}
        id="footer"
        className="custom"
        style={{ opacity: 0.5 }}
        data-testid="footer"
      >
        <i data-testid="child" />
      </Footer>,
    );
    const footer = container.querySelector('footer')!;
    const footerContainer = footer.firstElementChild!;
    const mainColumn = footerContainer.firstElementChild!;

    expect(footer.getAttribute('class')).toBe('bh-footer custom');
    expect(footer).toHaveAttribute('id', 'footer');
    expect(footer).toHaveAttribute('data-testid', 'footer');
    expect(footer.style.opacity).toBe('0.5');
    // A Container with the class of the footer grid.
    expect(footerContainer.getAttribute('class')).toBe(
      'bh-container bh-footer__container',
    );
    expect(mainColumn.getAttribute('class')).toBe(
      'bh-footer__column bh-footer__main-column',
    );
    expect(screen.getByTestId('logo').parentElement).toBe(mainColumn);
    expect(screen.getByTestId('nav').parentElement).toBe(mainColumn);
    expect(screen.getByTestId('child').parentElement).toBe(footerContainer);
  });

  test('`as` changes the element', () => {
    const { container } = customRender(
      <Footer
        {...{ as: 'div' }}
        id="footer"
      />,
    );
    const root = container.firstElementChild!;

    expect(root.tagName).toBe('DIV');
    expect(root).toHaveClass('bh-footer');
    expect(root).not.toHaveAttribute('as');
  });

  test('the parts apps compose a footer of add their classes', () => {
    customRender(
      <FooterColumn data-testid="column">
        <FooterLogoLink
          href="/"
          data-testid="logo"
        />
        <FooterColumnLabel>Label</FooterColumnLabel>
        <FooterNav data-testid="nav">
          <FooterText>Text</FooterText>
          <FooterNavLink href="/link">Link</FooterNavLink>
        </FooterNav>
      </FooterColumn>,
    );

    expect(classList(screen.getByTestId('column'))).toEqual([
      'bh-footer__column',
    ]);
    expect(classList(screen.getByTestId('logo'))).toEqual([
      'bh-footer__logo-link',
    ]);
    expect(screen.getByText('Label')).toHaveClass(
      'bh-typography',
      'bh-footer__column-label',
    );
    expect(classList(screen.getByTestId('nav'))).toEqual(['bh-footer__nav']);
    expect(screen.getByText('Text')).toHaveClass(
      'bh-typography',
      'bh-footer__text',
    );
    expect(classList(screen.getByText('Link'))).toEqual([
      'bh-footer__nav-link',
    ]);
  });

  test('the links render `as` a router link with its props', () => {
    const Router: React.FC<
      React.ComponentProps<'a'> & { to: { pathname: string } }
    > = ({ to, children, ...props }) => (
      <a
        {...props}
        href={to.pathname}
        data-router
      >
        {children}
      </a>
    );
    customRender(
      <>
        <FooterNavLink
          as={Router}
          to={{ pathname: '/link' }}
          className="custom"
        >
          Link
        </FooterNavLink>
        <FooterLogoLink
          as={Router}
          to={{ pathname: '/' }}
        >
          Logo
        </FooterLogoLink>
      </>,
    );

    expect(screen.getByText('Link')).toHaveAttribute('data-router');
    expect(screen.getByText('Link')).toHaveAttribute('href', '/link');
    expect(screen.getByText('Link').className).toBe(
      'bh-footer__nav-link custom',
    );
    expect(screen.getByText('Logo')).toHaveAttribute('data-router');
    expect(screen.getByText('Logo').className).toBe('bh-footer__logo-link');
  });
});

describe('FooterMobile', () => {
  afterEach(() => {
    cleanup();
  });

  test('the buttons, the new chat button and a preset footer', () => {
    const { container } = customRender(<FooterMobile {...footerMobileProps} />);
    const root = container.firstElementChild!;
    const buttons = Array.from(root.querySelectorAll('button'));

    expect(root.getAttribute('class')).toBe('bh-footer-mobile');
    expect(buttons.map((button) => button.getAttribute('class'))).toEqual([
      'bh-footer-mobile__button',
      'bh-footer-mobile__button',
      'bh-footer-mobile__button bh-footer-mobile__new-chat-button',
      'bh-footer-mobile__button',
    ]);
    // The new chat button has its icon.
    expect(buttons[2].querySelector('svg')).not.toBeNull();

    fireEvent.click(buttons[0]);
    fireEvent.click(buttons[1]);
    fireEvent.click(buttons[2]);
    fireEvent.click(buttons[3]);
    expect(footerMobileProps.onMenuClick).toHaveBeenCalledTimes(1);
    expect(footerMobileProps.onChatsClick).toHaveBeenCalledTimes(1);
    expect(footerMobileProps.onAddChatClick).toHaveBeenCalledTimes(1);
    expect(footerMobileProps.onSettingsClick).toHaveBeenCalledTimes(1);
    cleanup();

    const preset = customRender(
      <FooterMobile
        {...footerMobileProps}
        isPreset
      />,
    );
    expect(preset.container.firstElementChild!.getAttribute('class')).toBe(
      'bh-footer-mobile bh-footer-mobile__preset',
    );
  });
});
