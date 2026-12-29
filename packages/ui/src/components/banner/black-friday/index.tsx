import React from 'react';
import { Typography } from '@/ui/components/typography';
import dashboardDesktop from './assets/dashboard/desktop.svg';
import dashboardTablet from './assets/dashboard/tablet.svg';
import dashboardMobile from './assets/dashboard/mobile.svg';
import mainDesktop from './assets/main/desktop.svg';
import mainMobile from './assets/main/mobile.svg';
import wave from './assets/wave.svg';
import { BlackFridayBannerProps } from './types';
import {
  blackFridayBannerBaseClasses,
  blackFridayBannerClasses as classes,
  blackFridayBannerVariantClasses,
} from './class-names';

// The picture of each width (only the one of the current width is shown).
// Decorative images: an empty `alt` (the styled parts had none).
const images = {
  dashboard: [
    <img
      alt=""
      key="desktop"
      src={dashboardDesktop}
      className={`${classes.background} ${classes['background-dashboard-desktop']}`}
    />,
    <img
      alt=""
      key="tablet"
      src={dashboardTablet}
      className={`${classes.background} ${classes['background-dashboard-tablet']}`}
    />,
    <img
      alt=""
      key="mobile"
      src={dashboardMobile}
      className={`${classes.background} ${classes['background-dashboard-mobile']}`}
    />,
  ],
  main: [
    <img
      alt=""
      key="desktop"
      src={mainDesktop}
      className={`${classes.background} ${classes['background-main-desktop']}`}
    />,
    <img
      alt=""
      key="tablet"
      // main/tablet.svg was a byte-identical copy
      src={dashboardDesktop}
      className={`${classes.background} ${classes['background-main-tablet']}`}
    />,
    <img
      alt=""
      key="mobile"
      src={mainMobile}
      className={`${classes.background} ${classes['background-main-mobile']}`}
    />,
  ],
};

/** The Black Friday banner. Styled with an SCSS module. */
export const BlackFridayBanner: React.FC<BlackFridayBannerProps> = ({
  $variant = 'main',
  backgroundText,
  title,
  text,
}) => {
  const variantClasses =
    blackFridayBannerVariantClasses[$variant] ?? blackFridayBannerBaseClasses;

  return (
    <div className={variantClasses.root}>
      <div className={classes.gradient} />
      <div className={variantClasses.backgroundText}>{backgroundText}</div>
      <img
        alt=""
        src={wave}
        className={variantClasses.wave}
      />
      {images[$variant]}
      <div className={variantClasses.container}>
        <Typography
          variant="banner-h3-black"
          component="h3"
          className={variantClasses.title}
        >
          {title}
        </Typography>
        <div className={variantClasses.description}>
          <Typography
            variant="body-xl-semibold"
            component="p"
            className={classes.text}
          >
            {text}
          </Typography>
        </div>
      </div>
    </div>
  );
};

export * from './mini';
