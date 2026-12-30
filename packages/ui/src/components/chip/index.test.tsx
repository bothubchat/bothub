import React from 'react';
import { readFileSync } from 'fs';
import path from 'path';
import { describe, test, expect, afterEach, vi } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { customRender } from '@/ui/tests';
import { Chip, ChipVariant } from './index';
import classes from './styles.module.scss';

describe('Chip', () => {
  afterEach(() => {
    cleanup();
  });

  test('opens the image with the keyboard', () => {
    const handleImageClick = vi.fn();
    customRender(
      <Chip
        isImage
        handleImageClick={handleImageClick}
      >
        photo.png
      </Chip>,
    );
    const trigger = screen.getByRole('button');

    expect(trigger.getAttribute('tabindex')).toBe('0');
    expect(trigger.style.cursor).toBe('pointer');
    fireEvent.keyDown(trigger, { key: 'Enter' });
    fireEvent.keyDown(trigger, { key: ' ' });
    fireEvent.click(trigger);
    expect(handleImageClick).toHaveBeenCalledTimes(3);
  });

  test('is not focusable without an image handler', () => {
    customRender(<Chip>label</Chip>);

    expect(screen.queryByRole('button')).toBeNull();
  });

  test('the classes are those of the SCSS module', () => {
    expect(classes).toEqual({
      root: 'bh-chip',
      default: 'bh-chip__default',
      input: 'bh-chip__input',
      includes: 'bh-chip__includes',
      text: 'bh-chip__text',
      image: 'bh-chip__image',
    });
  });

  test('variant is a class of the chip and of its content', () => {
    (['default', 'input'] as ChipVariant[]).forEach((variant) => {
      const { container } = customRender(<Chip variant={variant}>label</Chip>);
      const chip = container.firstElementChild!;
      const content = chip.firstElementChild!;

      expect(chip.tagName).toBe('DIV');
      expect(chip.getAttribute('class')).toBe(`bh-chip bh-chip__${variant}`);
      expect(content.tagName).toBe('DIV');
      expect(content.getAttribute('class')).toBe(
        `bh-chip bh-chip__${variant} bh-chip__includes`,
      );
      cleanup();
    });
  });

  test('a string child is a Typography with the chip text class', () => {
    const long = 'x'.repeat(40);
    customRender(
      <>
        <Chip>label</Chip>
        <Chip>{long}</Chip>
      </>,
    );

    expect(screen.getByText('label')).toHaveClass(
      'bh-typography',
      'bh-typography__body-s-medium',
      'bh-chip__text',
    );
    expect(screen.getByText(`${'x'.repeat(36)}...`)).toHaveClass(
      'bh-chip__text',
    );
  });

  test('start, image and other children', () => {
    const { container } = customRender(
      <Chip
        start={<i data-testid="start" />}
        image={<b data-testid="image" />}
      >
        <em data-testid="child" />
      </Chip>,
    );
    const chip = container.firstElementChild!;
    const content = chip.firstElementChild!;

    expect(screen.getByTestId('start').parentElement).toBe(content);
    expect(screen.getByTestId('image').parentElement).toBe(content);
    expect(screen.getByTestId('child').parentElement).toBe(chip);
  });

  test('passes className, style, ref and DOM props through', () => {
    const ref = React.createRef<HTMLDivElement>();
    const onClick = vi.fn();
    const { container } = customRender(
      <Chip
        ref={ref}
        className="custom"
        style={{ opacity: 0.5 }}
        id="chip"
        role="button"
        tabIndex={0}
        onClick={onClick}
      >
        label
      </Chip>,
    );
    const chip = container.firstElementChild as HTMLElement;

    fireEvent.click(chip);

    expect(ref.current).toBe(chip);
    expect(chip.getAttribute('class')).toBe('bh-chip bh-chip__default custom');
    expect(chip.style.opacity).toBe('0.5');
    expect(chip).toHaveAttribute('id', 'chip');
    expect(chip).toHaveAttribute('tabindex', '0');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test('the delete button calls onDelete only', () => {
    const onDelete = vi.fn();
    const onClick = vi.fn();
    customRender(
      <Chip
        onDelete={onDelete}
        onClick={onClick}
        deleteAriaLabel="Delete"
      >
        label
      </Chip>,
    );
    const button = screen.getByRole('button', { name: 'Delete' });

    fireEvent.click(button);

    expect(button.tagName).toBe('BUTTON');
    expect(button.querySelector('svg')).not.toBeNull();
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
  });

  test('`as` changes the element', () => {
    const { container } = customRender(
      <Chip
        {...{ as: 'button' }}
        variant="input"
      >
        label
      </Chip>,
    );
    const chip = container.firstElementChild!;

    expect(chip.tagName).toBe('BUTTON');
    expect(chip).toHaveClass('bh-chip', 'bh-chip__input');
    expect(chip).not.toHaveAttribute('as');
  });

  test('the chip CSS comes after the Skeleton and Image CSS', () => {
    // The module order decides: the radius of a chip image wins over the
    // radius of the Image skeleton at the same specificity by coming later.
    const source = readFileSync(path.join(__dirname, 'class-names.ts'), 'utf8');
    const modules = [
      ...source.matchAll(/^import (?:\w+ from )?'([^']+\.scss)';$/gm),
    ].map(([, file]) => file);

    expect(modules).toEqual([
      '@/ui/components/typography/styles.module.scss',
      '@/ui/components/skeleton/styles.module.scss',
      '@/ui/components/image/styles.module.scss',
      './styles.module.scss',
    ]);
  });
});
