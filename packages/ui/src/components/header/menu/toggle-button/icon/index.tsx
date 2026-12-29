import React from 'react';
import { useHeader } from '../../../context';
import classes from './styles.module.scss';

export type HeaderMenuToggleIconProps = {
  isOpen?: boolean;
};

export const HeaderMenuToggleIcon: React.FC<HeaderMenuToggleIconProps> =
  React.memo(({ isOpen }) => {
    const { isMenuOpen } = useHeader();

    const resultIsOpen = typeof isOpen !== 'undefined' ? isOpen : isMenuOpen;

    return (
      <div
        className={
          resultIsOpen ? `${classes.root} ${classes.open}` : classes.root
        }
      >
        <div className={classes.line} />
        <div className={classes.line} />
        <div className={classes.line} />
      </div>
    );
  });
