import { part } from '@/ui/utils/part';
import { messageFileClasses } from './class-names';

/** Несколько файлов: стопкой, у того же края, что и сообщение */
export const MessageFiles = part('div')({
  className: messageFileClasses.files,
});
