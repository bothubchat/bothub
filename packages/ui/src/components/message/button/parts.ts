import { Button } from '@/ui/components/button';
import { part } from '@/ui/utils/part';
import classes from './styles.module.scss';

/** A button under a message, in MessageButtons. */
export const MessageButton = part(Button)({
  size: 'small',
  variant: 'secondary',
  className: classes.root,
});
