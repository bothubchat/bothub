// The CSS of Skeleton and Image first: the parts of a message image are those
// components with a class that overrides their rules at the same specificity.
// Their modules, not the components (see bold/class-names.ts).
import '@/ui/components/skeleton/styles.module.scss';
import '@/ui/components/image/styles.module.scss';
import { scaleValue } from '@/ui/styles/scale/static';
import classes from './styles.module.scss';

export { classes as messageImageClasses };

export const getMessageImageNativeClassName = (
  loading: boolean,
  clickable: boolean,
  progress: boolean,
): string => {
  let className: string = classes.native;
  if (loading) {
    className += ` ${classes['native-loading']}`;
  }
  if (progress) {
    className += ` ${classes['native-progress']}`;
  } else if (clickable) {
    className += ` ${classes['native-clickable']}`;
  }

  return className;
};

/** A size of the skeleton: px, scaled like the CSS of the package. */
export const getMessageImageSkeletonSize = (
  property: 'width' | 'height',
  value: number,
): string => scaleValue(property, `${value}px`);
