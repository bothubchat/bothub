import { describe, test, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent } from '@testing-library/react';
import { customRender } from '@/ui/tests';
import { Badge, BadgeText, BadgeVariant } from '.';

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

  test('BadgeText is the text of a Badge', () => {
    const { getByText } = customRender(
      <>
        <Badge>own</Badge>
        <Badge>
          <BadgeText $variant="error">child</BadgeText>
        </Badge>
      </>,
    );

    expect(getByText('own')).toHaveClass('bh-badge__text');
    expect(getByText('child').className.split(' ').sort()).toEqual(
      getByText('own').className.split(' ').sort(),
    );
    expect(getByText('child')).not.toHaveAttribute('$variant');
  });
});
