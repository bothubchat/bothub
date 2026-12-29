import React from 'react';
import { Skeleton, type SkeletonProps } from '@/ui/components/skeleton';

/** The skeleton of a cell's text (the client app renders it). */
export const TableCellSkeleton: React.FC<Omit<SkeletonProps, 'width'>> = (
  props,
) => (
  <Skeleton
    {...props}
    width={90}
  />
);
