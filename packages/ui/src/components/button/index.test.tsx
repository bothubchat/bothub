import { createRef, useState } from 'react';
import { describe, test, expect, afterEach, vi } from 'vitest';
import { act, cleanup, fireEvent, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { css, ServerStyleSheet, styled } from 'styled-components';
import { customRender, TestProvider } from '@/ui/tests';
import { THEMES, Theme, ThemeMode } from '@/ui/theme';
import { useIconOrNull } from '@/ui/components/icon';
import { LightningIcon } from '@/ui/icons/lightning';
import { Button, ButtonStyled, ButtonText, ButtonVariant } from '.';
import classes from './styles.module.scss';

describe('button', () => {
  afterEach(() => {
    cleanup();
  });

  test('forwards the ref to the rendered element', () => {
    const ref = createRef<HTMLButtonElement>();
    const callbackRef = vi.fn();

    customRender(
      <>
        <Button ref={ref}>Object ref</Button>
        <Button
          ref={callbackRef}
          component="a"
          href="#link"
        >
          Callback ref
        </Button>
      </>,
    );

    expect(ref.current).toBe(screen.getByText('Object ref').closest('button'));
    expect(callbackRef).toHaveBeenCalledWith(
      screen.getByText('Callback ref').closest('a'),
    );
  });

  test('the root class and a class per variant', () => {
    expect(classes.root).toBe('bh-button');
    expect(classes.label).toBe('bh-button__label');

    (
      [
        'primary',
        'primary-transparent',
        'primary-outline',
        'gradient',
        'secondary',
        'success',
        'text',
        'help',
      ] as ButtonVariant[]
    ).forEach((variant) => {
      customRender(<Button variant={variant}>{variant}</Button>);
      const button = screen.getByRole('button');

      expect(button).toHaveClass(
        'bh-button',
        `bh-button__${variant}`,
        `bh-button__${variant}-interactive`,
      );
      expect(button.className).not.toMatch(/sc-/);
      cleanup();
    });
  });

  test('size, corner, icon, fullWidth, disabled and skeleton are classes', () => {
    customRender(
      <>
        <Button>Small</Button>
        <Button size="md">Md</Button>
        <Button
          size="md"
          corner="rounded"
          aria-label="Icon"
        >
          <LightningIcon />
        </Button>
        <Button
          variant="text"
          fullWidth
        >
          Text
        </Button>
        <Button disabled>Disabled</Button>
        <Button
          variant="success"
          skeleton
          aria-label="Skeleton"
        >
          Skeleton
        </Button>
      </>,
    );
    const button = (name: string) => screen.getByRole('button', { name });

    expect(button('Small')).toHaveClass('bh-button__small');
    expect(button('Md')).toHaveClass('bh-button__md');
    expect(button('Icon')).toHaveClass(
      'bh-button__md-icon',
      'bh-button__rounded',
    );
    expect(button('Text')).toHaveClass(
      'bh-button__flat',
      'bh-button__full-width',
      'bh-button__text-hover',
    );
    expect(button('Text')).not.toHaveClass('bh-button__small');
    // No :hover and :active rules for a disabled or skeleton button
    expect(button('Disabled')).toHaveClass(
      'bh-button__primary-inactive',
      'bh-button__disabled',
    );
    expect(button('Disabled')).not.toHaveClass(
      'bh-button__primary-interactive',
    );
    expect(button('Skeleton')).toHaveClass(
      'bh-button__success-inactive',
      'bh-button__skeleton',
    );
    expect(button('Skeleton')).not.toHaveClass(
      'bh-button__success-interactive',
    );
  });

  test('a string child is the label, with the classes of its variant', () => {
    customRender(
      <>
        <Button>Primary</Button>
        <Button
          variant="primary-outline"
          size="md"
        >
          Outline
        </Button>
        <Button
          variant="secondary"
          disabled
        >
          Disabled
        </Button>
      </>,
    );

    expect(screen.getByText('Primary').className).toBe(
      'bh-button__label bh-button__label-primary',
    );
    expect(screen.getByText('Outline').className).toBe(
      'bh-button__label bh-button__label-md bh-button__label-primary-outline',
    );
    expect(screen.getByText('Disabled').className).toBe(
      'bh-button__label bh-button__label-disabled',
    );
  });

  test('an outline button has the rules of the light mode only in it', () => {
    const render = (mode: ThemeMode) => {
      customRender(<Button variant="primary-outline">{mode}</Button>, {
        providerProps: { children: null, theme: { mode } },
      });

      return screen.getByRole('button', { name: mode });
    };

    expect(render('light')).toHaveClass('bh-button__outline-light');
    expect(render('dark')).not.toHaveClass('bh-button__outline-light');
  });

  test('the iconFill of an icon text button is a custom property', () => {
    customRender(
      <>
        <Button
          variant="text"
          iconFill="#123456"
          aria-label="Fill"
        >
          <LightningIcon />
        </Button>
        <Button
          variant="text"
          aria-label="Gray"
        >
          <LightningIcon />
        </Button>
        <Button
          iconFill="#123456"
          aria-label="Primary"
        >
          <LightningIcon />
        </Button>
      </>,
    );
    const button = (name: string) => screen.getByRole('button', { name });

    expect(button('Fill')).toHaveClass(
      'bh-button__text-icon',
      'bh-button__text-icon-fill',
    );
    expect(
      button('Fill').style.getPropertyValue('--bothub-button-icon-fill'),
    ).toBe('#123456');
    expect(button('Gray')).toHaveClass('bh-button__text-icon');
    expect(button('Gray')).not.toHaveClass('bh-button__text-icon-fill');
    expect(button('Gray').getAttribute('style')).toBeNull();
    // Other variants give the fill to their icons only
    expect(button('Primary').getAttribute('style')).toBeNull();
  });

  test('does not generate a class per color', () => {
    const setColor: { current: (color: string) => void } = {
      current: () => {},
    };
    const Host = () => {
      const [color, setColorState] = useState('#000001');
      setColor.current = setColorState;

      return <Button color={color}>Colored</Button>;
    };

    customRender(<Host />);
    const button = screen.getByRole('button');
    const { className } = button;

    for (let index = 2; index <= 20; index++) {
      const color = `#${index.toString(16).padStart(6, '0')}`;
      act(() => setColor.current(color));

      expect(button.className).toBe(className);
      expect(button.style.getPropertyValue('--bothub-button-color')).toBe(
        color,
      );
    }
  });

  test('keeps the style prop together with the color', () => {
    customRender(
      <Button
        color="#123456"
        style={{ marginTop: 4 }}
      >
        Styled
      </Button>,
    );
    const button = screen.getByRole('button');

    expect(button.style.marginTop).toBe('4px');
    expect(button.style.getPropertyValue('--bothub-button-color')).toBe(
      '#123456',
    );
  });

  test('passes className, DOM props and the type through', () => {
    customRender(
      <>
        <Button
          className="custom"
          id="button"
          data-test="value"
          type="submit"
        >
          Submit
        </Button>
        <Button
          component="label"
          htmlFor="input"
        >
          Label
        </Button>
      </>,
    );
    const button = screen.getByRole('button');

    expect(button.className).toMatch(/^bh-button .* custom$/);
    expect(button).toHaveAttribute('id', 'button');
    expect(button).toHaveAttribute('data-test', 'value');
    expect(button).toHaveAttribute('type', 'submit');
    expect(screen.getByText('Label').closest('label')).toHaveAttribute(
      'for',
      'input',
    );
  });

  test('a styled() wrapper adds its class and keeps the element', () => {
    const Wrapped = styled(Button)`
      padding: 4px;
    `;
    const props = { theme: { mode: 'dark' }, as: 'div' };
    customRender(
      <>
        <Wrapped variant="secondary">Wrapped</Wrapped>
        <Wrapped
          component="a"
          href="#link"
          forwardedAs="span"
        >
          Anchor
        </Wrapped>
        <Button {...(props as React.ComponentProps<typeof Button>)}>
          Direct
        </Button>
      </>,
    );
    const wrapped = screen.getByRole('button', { name: 'Wrapped' });
    const anchor = screen.getByText('Anchor').closest('a');
    const direct = screen.getByRole('button', { name: 'Direct' });

    expect(wrapped).toHaveClass('bh-button', 'bh-button__secondary');
    expect(wrapped.classList.length).toBeGreaterThan(direct.classList.length);
    // `component` picks the element, as before: `as` never did
    expect(anchor).toHaveClass('bh-button');
    expect(anchor).not.toHaveAttribute('as');
    expect(direct.tagName).toBe('BUTTON');
    expect(direct).not.toHaveAttribute('theme');
    expect(direct).not.toHaveAttribute('as');
  });

  test('the ButtonText selector matches the label of a Button too', () => {
    expect(
      css`
        ${ButtonText} {
          color: red;
        }
      `.join(''),
    ).toContain('.bh-button__label');

    customRender(
      <Button>
        <ButtonText
          $variant="primary"
          $size="md"
          $disabled={false}
        >
          Child
        </ButtonText>
      </Button>,
    );

    expect(screen.getByText('Child')).toHaveClass(
      'bh-button__label',
      'bh-button__label-md',
      'bh-button__label-primary',
    );
  });

  test('the legacy ButtonStyled renders the button classes', () => {
    expect(
      css`
        ${ButtonStyled} {
          color: red;
        }
      `.join(''),
    ).toContain('.bh-button');

    customRender(
      <ButtonStyled
        $icon={false}
        $variant="gradient"
        $size="md"
        $corner="brick"
        $fullWidth
        $skeleton={false}
        $disabled={false}
        $disableHoverColor={false}
        $mode="dark"
        $color="#123456"
        style={{ marginTop: 4 }}
      />,
    );
    const button = screen.getByRole('button');

    expect(button).toHaveClass(
      'bh-button__gradient',
      'bh-button__md',
      'bh-button__full-width',
      'bh-button__colored',
      'bh-button__colored-interactive',
    );
    expect(button.style.getPropertyValue('--bothub-button-color')).toBe(
      '#123456',
    );
    expect(button.style.marginTop).toBe('4px');
  });

  test('renders no styled-components CSS', () => {
    const collect = (element: React.ReactElement) => {
      const sheet = new ServerStyleSheet();
      try {
        const html = renderToString(sheet.collectStyles(element));
        return { html, styles: sheet.getStyleTags() };
      } finally {
        sheet.seal();
      }
    };
    const buttons = collect(
      <TestProvider disableGlobalStyle>
        <Button
          variant="primary-outline"
          size="md"
          color="#123456"
        >
          Text
        </Button>
        <Button skeleton>Skeleton</Button>
        <Button variant="help" />
      </TestProvider>,
    );

    expect(buttons.html).toContain('bh-button__primary-outline');
    // The provider's global styles only.
    expect(buttons.styles).toBe(
      collect(<TestProvider disableGlobalStyle>{null}</TestProvider>).styles,
    );
  });

  test('blocks clicks on a disabled non-button component', () => {
    const onClick = vi.fn();

    customRender(
      <Button
        component="a"
        href="#link"
        disabled
        onClick={onClick}
      >
        Link
      </Button>,
    );
    const link = screen.getByText('Link').closest('a') as HTMLAnchorElement;

    expect(link.getAttribute('aria-disabled')).toBe('true');
    const notPrevented = fireEvent.click(link);
    expect(notPrevented).toBe(false);
    expect(onClick).not.toHaveBeenCalled();
  });

  test('keeps clicks on an enabled non-button component', () => {
    const onClick = vi.fn();

    customRender(
      <Button
        component="span"
        onClick={onClick}
      >
        Span
      </Button>,
    );
    const span = screen.getByText('Span').closest('span[class]');

    expect(span?.getAttribute('aria-disabled')).toBeNull();
    fireEvent.click(span as Element);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test('uses the bright accent icon fill in a custom scheme', () => {
    const base = THEMES.standard.dark;
    const customTheme: Theme = {
      ...base,
      scheme: 'custom',
      colors: {
        ...base.colors,
        accent: { ...base.colors.accent, primary: '#FFFFFF' },
        custom: {
          ...base.colors.custom,
          interface: { text: '#111111' },
        },
      },
    };
    let fill: string | undefined;
    const IconProbe = () => {
      fill = useIconOrNull()?.fill;

      return null;
    };

    customRender(<Button startIcon={<IconProbe />}>Custom</Button>, {
      providerProps: {
        children: null,
        theme: { scheme: 'custom', customTheme },
      },
    });

    expect(fill).toBe('#111111');
  });
});
