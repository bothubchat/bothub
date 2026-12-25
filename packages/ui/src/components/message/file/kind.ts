import { messageFileTints as TINTS } from './tints';

export interface MessageFileKind {
  /** Надпись в плитке файла: расширение заглавными */
  label: string;
  /** Цвет надписи и её подложки */
  tint: string;
}

const TINT_BY_EXTENSION: Record<string, string> = {
  pdf: TINTS.pdf,
  doc: TINTS.document,
  docx: TINTS.document,
  rtf: TINTS.document,
  odt: TINTS.document,
  xls: TINTS.table,
  xlsx: TINTS.table,
  csv: TINTS.table,
  ppt: TINTS.slides,
  pptx: TINTS.slides,
};

const LABEL_LIMIT = 4;
const NO_EXTENSION_LABEL = 'FILE';

/** Что написать в плитке файла и каким цветом: по расширению его имени */
export const getFileKind = (name: string): MessageFileKind => {
  const match = /\.([a-z0-9]+)$/i.exec(name.trim());

  if (!match) {
    return { label: NO_EXTENSION_LABEL, tint: TINTS.other };
  }

  const extension = match[1].toLowerCase();

  return {
    label: extension.slice(0, LABEL_LIMIT).toUpperCase(),
    tint: TINT_BY_EXTENSION[extension] ?? TINTS.other,
  };
};
