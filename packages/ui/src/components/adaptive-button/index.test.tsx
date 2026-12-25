import { describe, test, expect, afterEach } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { styled } from 'styled-components';
import { customRender } from '@/ui/tests';
import { ButtonSize, ButtonVariant } from '@/ui/components/button';
import { DownloadImgIcon } from '@/ui/icons';
import { AdaptiveButton } from './index';
import classes from './styles.module.scss';

describe('AdaptiveButton', () => {
  afterEach(() => {
    cleanup();
  });

  test('the classes are those of the SCSS module', () => {
    expect(classes).toEqual({
      root: 'bh-adaptive-button',
      'icon-small': 'bh-adaptive-button__icon-small',
      'icon-md': 'bh-adaptive-button__icon-md',
      flat: 'bh-adaptive-button__flat',
      tooltip: 'bh-adaptive-button__tooltip',
    });
  });

  test('a Button with the mobile padding of its variant and size', () => {
    // Variant, size, the padding of the Button and the mobile one.
    const cases: [ButtonVariant, ButtonSize, string, string | null][] = [
      ['primary', 'small', 'small', 'icon-small'],
      ['primary-transparent', 'md', 'md', 'icon-md'],
      ['secondary', 'md', 'md', 'icon-md'],
      ['text', 'small', 'flat', 'flat'],
      ['help', 'md', 'flat', 'flat'],
      ['primary-outline', 'md', 'md', null],
      ['gradient', 'small', 'small', null],
      ['success', 'small', 'small', null],
    ];

    cases.forEach(([variant, size, buttonPadding, padding]) => {
      customRender(
        <AdaptiveButton
          variant={variant}
          size={size}
          className="custom"
        >
          Label
        </AdaptiveButton>,
      );
      const button = screen.getByRole('button');
      const adaptiveClasses = [...button.classList].filter((name) =>
        name.startsWith('bh-adaptive-button'),
      );

      expect(button).toHaveClass(
        'bh-button',
        `bh-button__${variant}`,
        `bh-button__${buttonPadding}`,
      );
      expect(adaptiveClasses).toEqual(
        [
          'bh-adaptive-button',
          padding && `bh-adaptive-button__${padding}`,
        ].filter(Boolean),
      );
      expect(button.className).toMatch(/ custom$/);
      cleanup();
    });
  });

  test('the label is in a tooltip, hidden above mobile by its class', () => {
    customRender(
      <AdaptiveButton
        startIcon={<DownloadImgIcon />}
        tooltip={{ className: 'custom', placement: 'top-right' }}
      >
        Download
      </AdaptiveButton>,
    );

    fireEvent.mouseEnter(screen.getByRole('button'));
    const popup = screen.getByRole('tooltip');

    expect(popup).toHaveClass(
      'bh-tooltip',
      'bh-adaptive-button__tooltip',
      'custom',
    );
    expect(popup).toHaveTextContent('Download');
  });

  test('a styled() wrapper adds its class', () => {
    const Wrapped = styled(AdaptiveButton)`
      margin: 4px;
    `;
    customRender(<Wrapped variant="secondary">Wrapped</Wrapped>);
    const button = screen.getByRole('button');

    expect(button).toHaveClass(
      'bh-adaptive-button',
      'bh-adaptive-button__icon-small',
      'bh-button__secondary',
    );
    expect([...button.classList].some((name) => !name.startsWith('bh-'))).toBe(
      true,
    );
  });
});
