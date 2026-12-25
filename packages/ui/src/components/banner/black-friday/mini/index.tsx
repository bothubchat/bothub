import React from 'react';
import { Typography } from '@/ui/components/typography';
import wave from './assets/wave-bg.svg';
import percent from './assets/percent.svg';
import { bannerMiniBlackFridayClasses as classes } from './class-names';

interface BannerMiniBlackFridayProps {
  title: string;
  text: string;
}

/** The small Black Friday banner. Styled with an SCSS module. */
export const BannerMiniBlackFriday: React.FC<BannerMiniBlackFridayProps> = ({
  title,
  text,
}) => (
  <div className={classes.root}>
    <div className={classes.background} />
    <img
      src={wave}
      alt="wave"
      className={classes.wave}
    />
    <img
      src={percent}
      alt="percent"
      className={classes.percent}
    />
    <div className={classes.content}>
      <span className={classes.title}>{title}</span>
      <Typography
        variant="body-s-regular"
        className={classes.text}
      >
        {text}
      </Typography>
    </div>
  </div>
);
