import React from 'react';
import { styled } from 'styled-components';

const getSizeStyle = (
  property: 'width' | 'height',
  value: number | string | undefined,
): string => {
  if (typeof value === 'undefined') {
    return '';
  }
  if (typeof value === 'number') {
    return `${property}: ${value}px;`;
  }

  return `${property}: ${value};`;
};

// Icon renders a plain svg with the classes of `styles.module.scss`, its
// size in a custom property it always sets. IconStyled is kept for apps that
// render it directly, with its own rules: the module's size rule would turn
// a missing `width` or `height` into `unset` instead of leaving it to the
// attribute.

/** @deprecated Use `Icon`, or `iconClassName` as a selector. */
export const IconStyled: React.FC<React.ComponentProps<'svg'>> = styled.svg`
  display: inline-flex;
  flex-shrink: 0;
  ${({ width, height }) =>
    getSizeStyle('width', width) + getSizeStyle('height', height)}
`;
