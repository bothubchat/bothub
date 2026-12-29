import React from 'react';
import { Typography } from '@/ui/components/typography';
import phones from './assets/phone.webp';
import { bothubAppBannerClasses as classes } from './class-names';

interface BothubAppBannerProps {
  title: string;
  description: string;
  href: string;
}

/** The banner of the BotHub app. Styled with an SCSS module. */
export const BothubAppBanner: React.FC<BothubAppBannerProps> = ({
  title,
  description,
  href,
}) => (
  <a
    href={href}
    className={classes.root}
  >
    <div className={classes.gradient} />
    <div className={classes['background-shadow']} />
    <img
      src={phones}
      alt="phones"
      className={classes['background-image']}
    />
    <div className={classes.container}>
      <img
        src={phones}
        alt="phones"
        className={classes.image}
      />
      <div className={classes.content}>
        <Typography
          variant="banner-h3-black"
          component="p"
          className={classes.title}
        >
          {title}
        </Typography>
        <Typography
          variant="body-m-medium"
          component="p"
          className={classes.description}
        >
          {description}
        </Typography>
      </div>
    </div>
  </a>
);

export * from './mini';
