import React, { useMemo } from 'react';
// The Typography CSS first: the text overrides its font and color at the
// same specificity. The module, not only the component: a bundler keeps a
// bare import only of a file with side effects.
import '@/ui/components/typography/styles.module.scss';
import { Typography } from '@/ui/components/typography';
import classes from './styles.module.scss';

const localeMap = {
  ru: 'ru-RU',
  kz: 'ru-RU',
  es: 'es-ES',
  fr: 'fr-FR',
  pt: 'pt-PT',
  en: 'en-US',
};

export type DateBadgeLocaleProp = 'ru' | 'kz' | 'en' | 'es' | 'fr' | 'pt';

export interface DateBadgeProps {
  date?: string | null;
  locale: DateBadgeLocaleProp;
}

export const DateBadge: React.FC<DateBadgeProps> = React.memo(
  ({ date, locale }) => {
    // Hooks run before the early return, so `date` may become empty later.
    const parsedDate = useMemo(
      () =>
        date
          ? new Date(date).toLocaleDateString(localeMap[locale], {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })
          : null,
      [date, locale],
    );

    if (!parsedDate) {
      return null;
    }

    return (
      <div className={classes.root}>
        <Typography
          variant="body-m-medium"
          className={classes.text}
        >
          {parsedDate}
        </Typography>
      </div>
    );
  },
);
