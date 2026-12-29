import type React from 'react';
import classes from './styles.module.scss';
import { messageFileTints } from './tints';

export { classes as messageFileClasses };

/** Custom properties of a file card (`styles.module.scss`). */
export const messageFileProperties = {
  /** The color of the tile: a `.tile-…` class or inline. */
  tint: '--bothub-message-file-tint',
} as const;

// The classes of each part, as the styled parts rendered them.

const withPreviewClassName = `${classes.root} ${classes['with-preview']}`;

export const getMessageFileClassName = (withPreview: boolean): string =>
  withPreview ? withPreviewClassName : classes.root;

const createTileProps = (className: string) => ({
  className: `${classes.tile} ${className}`,
});

type TileProps = { className: string; style?: React.CSSProperties };

// The tiles of the file types: a class each, no inline style.
const tileProps = new Map<string, TileProps>([
  [messageFileTints.pdf, createTileProps(classes['tile-pdf'])],
  [messageFileTints.document, createTileProps(classes['tile-document'])],
  [messageFileTints.table, createTileProps(classes['tile-table'])],
  [messageFileTints.slides, createTileProps(classes['tile-slides'])],
  [messageFileTints.other, createTileProps(classes['tile-other'])],
]);

/** The props of the tile of a file type; another `tint` is set inline. */
export const getMessageFileTileProps = (tint: string): TileProps =>
  tileProps.get(tint) ?? {
    className: classes.tile,
    style: { [messageFileProperties.tint]: tint } as React.CSSProperties,
  };
