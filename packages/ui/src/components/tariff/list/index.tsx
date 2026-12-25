import React, { PropsWithChildren } from 'react';
import classes from './styles.module.scss';

type TariffListProps = PropsWithChildren;

/** The grid of the tariff cards. Styled with an SCSS module. */
export const TariffList: React.FC<TariffListProps> = ({ children }) => (
  <form className={classes.root}>{children}</form>
);
