import { scaleValue } from '@/ui/styles/scale/static';
import { part } from '@/ui/utils/part';
import styles from './page.module.scss';

// What the matrices share.

/** A length from the props of a story: follows the scale as in the CSS. */
export const scaledPx = (value: number): string =>
  scaleValue('width', `${value}px`);

export const Page = part('div')({ className: styles.page });

/** The variants of one kind, next to each other. */
export const Row = part('div')({ className: styles.row });

export const CenteredRow = part('div')({ className: styles['centered-row'] });

/** The caption of a cell. */
export const Label = part('code')({ className: styles.label });

/** The caption in front of a row: the variants of a page are in columns. */
export const RowLabel = part('code')({ className: styles['row-label'] });
