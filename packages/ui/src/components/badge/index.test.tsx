import { describe, test, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent } from '@testing-library/react';
import { css, styled } from 'styled-components';
import { customRender } from '@/ui/tests';
import { Badge, BadgeSkeleton, BadgeStyled, BadgeText, BadgeVariant } from '.';
import { getBadgeClassName } from './class-names';

afterEach(() => {
  cleanup();
});

describe('badge', () => {
  test('variant, brick and skeleton are classes', () => {
    (['info', 'blue', 'success', 'critic', 'error'] as BadgeVariant[]).forEach(
      (variant) => {
        const { container } = customRender(
          <Badge variant={variant}>text</Badge>,
        );
        const element = container.firstElementChild!;

        expect(element).toHaveClass('bh-badge', `bh-badge__${variant}`);
        expect(element).not.toHaveClass(
          'bh-badge__brick',
          'bh-badge__skeleton',
        );
        cleanup();
      },
    );

    const { container } = customRender(
      <Badge
        brick
        skeleton
      />,
    );

    expect(container.firstElementChild).toHaveClass(
      'bh-badge__info',
      'bh-badge__brick',
      'bh-badge__skeleton',
    );
  });

  test('a string child is a Typography with the badge text classes', () => {
    const { getByText } = customRender(<Badge>text</Badge>);

    expect(getByText('text')).toHaveClass(
      'bh-typography__body-s-medium',
      'bh-badge__text',
    );
  });

  test('skeleton replaces the children', () => {
    const { container, queryByText } = customRender(
      <Badge skeleton>text</Badge>,
    );

    expect(queryByText('text')).toBeNull();
    expect(container.querySelector('.bh-skeleton')).toHaveClass(
      'bh-badge__placeholder',
    );
  });

  test('passes className, DOM props and mouse handlers through', () => {
    const onMouseEnter = vi.fn();
    const { container } = customRender(
      <Badge
        className="custom"
        id="badge"
        onMouseEnter={onMouseEnter}
      >
        text
      </Badge>,
    );
    const element = container.firstElementChild!;

    fireEvent.mouseEnter(element);

    expect(element).toHaveClass('custom', 'bh-badge');
    expect(element).toHaveAttribute('id', 'badge');
    expect(element).not.toHaveAttribute('rounded');
    expect(onMouseEnter).toHaveBeenCalledTimes(1);
  });

  test('the BadgeText selector matches the text of a Badge too', () => {
    expect(
      css`
        ${BadgeText} {
          color: red;
        }
      `.join(''),
    ).toContain(`.${'bh-badge__text'}`);

    const { getByText } = customRender(
      <>
        <Badge>own</Badge>
        <Badge>
          <BadgeText $variant="error">child</BadgeText>
        </Badge>
      </>,
    );

    expect(getByText('own')).toHaveClass('bh-badge__text');
    expect(getByText('child')).toHaveClass(
      'bh-badge__text',
      'bh-typography__body-s-medium',
    );
  });

  test('legacy styled parts render the badge classes', () => {
    const { container } = customRender(
      <BadgeStyled
        $variant="success"
        $brick
        $rounded
        $skeleton={false}
      >
        <BadgeSkeleton />
      </BadgeStyled>,
    );
    const element = container.firstElementChild!;

    expect(element).toHaveClass('bh-badge__success', 'bh-badge__brick');
    expect(element.firstElementChild).toHaveClass(
      'bh-skeleton',
      'bh-badge__placeholder',
    );
  });

  test('a styled() wrapper adds its class', () => {
    const Wrapped = styled(Badge)`
      height: auto;
    `;
    const { container } = customRender(<Wrapped variant="blue">text</Wrapped>);
    const element = container.firstElementChild!;

    expect(element).toHaveClass('bh-badge__blue');
    expect(element.classList.length).toBeGreaterThan(
      getBadgeClassName({
        variant: 'blue',
        brick: false,
        skeleton: false,
      }).split(' ').length,
    );
  });
});
