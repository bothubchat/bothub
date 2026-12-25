import React from 'react';
import { useHeaderMenu } from '@/ui/components/header/menu/context';
import { useHeader } from '../context';
import { getHeaderUserClassName } from './class-names';

export interface HeaderUserProps extends React.PropsWithChildren {}

export const HeaderUser: React.FC<HeaderUserProps> = ({ children }) => {
  const { variant } = useHeader();
  const { isInMenu } = useHeaderMenu();

  return (
    <div className={getHeaderUserClassName(variant, isInMenu)}>{children}</div>
  );
};

export * from './styled';
export * from './button';
