import { useMessage } from '../context';
import { messageClasses } from '../class-names';
import classes from './styles.module.scss';

/** Время под пузырём пользователя видно по наведению, пометка — всегда */
const revealedTextClassName = `${classes.text} ${messageClasses.reveal}`;

export interface MessageTimestampProps {
  time?: string | number;
  edited?: boolean;
  editedText?: string;
}

const formatTime = (time: string | number) => {
  const date = new Date(time);
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');

  return `${hours}:${minutes}`;
};

export const MessageTimestamp = ({
  time,
  edited,
  editedText,
}: MessageTimestampProps) => {
  const { variant } = useMessage();
  const label = edited ? editedText : undefined;

  if (!time && !label) return null;

  // Под пузырём пользователя время видно по наведению, пометка — всегда
  const isRevealed = variant === 'user';

  return (
    <div className={classes.root}>
      {time && (
        <span
          className={isRevealed ? revealedTextClassName : classes.text}
          data-message-reveal={isRevealed || undefined}
        >
          {formatTime(time)}
        </span>
      )}
      {/* Пометка стоит у края: скрытое до наведения время её не сдвигает */}
      {label && <span className={classes.text}>{label}</span>}
    </div>
  );
};
