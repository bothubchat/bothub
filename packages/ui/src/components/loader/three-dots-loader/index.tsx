import classes from './styles.module.scss';

export interface ThreeDotsLoaderProps {
  className?: string;
}

export const ThreeDotsLoader = (props: ThreeDotsLoaderProps) => (
  <div
    className={
      props.className ? `${classes.root} ${props.className}` : classes.root
    }
  >
    <div className={classes.dot} />
    <div className={classes.dot} />
    <div className={classes.dot} />
  </div>
);
