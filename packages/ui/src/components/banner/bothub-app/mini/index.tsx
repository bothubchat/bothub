import React from 'react';
import { Badge } from '@/ui/components/badge';
import { Typography } from '@/ui/components/typography';
import { bothubAppBannerMiniClasses as classes } from './class-names';

interface BothubAppBannerMiniProps {
  title: string;
  text: string;
  href: string;
}

/** The small banner of the BotHub app. Styled with an SCSS module. */
export const BothubAppBannerMini: React.FC<BothubAppBannerMiniProps> = ({
  title,
  href,
  text,
}) => (
  <a
    href={href}
    className={classes.root}
  >
    <Typography
      variant="body-l-regular"
      className={classes.title}
    >
      <Badge
        variant="blue"
        className={classes.badge}
      >
        New
      </Badge>
      {title}
    </Typography>
    <Typography
      variant="body-m-medium"
      className={classes.text}
    >
      {text}
    </Typography>
  </a>
);
