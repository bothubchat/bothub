import { ChevronRightLineIcon } from '@/ui/icons/chevron-right-line';

import { MessageVariant, MessageVersionEventHandler } from '../types';
import classes from './styles.module.scss';

const ICON_SIZE = 14;

export type MessageVersionsType = {
  id?: string;
  /** Не используется: переключатель стоит в строке действий у любого сообщения */
  // eslint-disable-next-line react/no-unused-prop-types
  variant?: MessageVariant;
  version?: number;
  totalVersions?: number;
  onNextVersion?: MessageVersionEventHandler;
  onPrevVersion?: MessageVersionEventHandler;
};

export const MessageVersions = ({
  id,
  version,
  totalVersions,
  onNextVersion,
  onPrevVersion,
}: MessageVersionsType) => {
  if (typeof version !== 'number' || typeof totalVersions !== 'number') {
    return null;
  }

  const handleNext = () => {
    if (version !== totalVersions) {
      onNextVersion?.(id);
    }
  };

  const handlePrev = () => {
    if (version !== 1) {
      onPrevVersion?.(id);
    }
  };

  return (
    <div className={classes.root}>
      <button
        type="button"
        className={classes['switch-button']}
        disabled={version === 1}
        onClick={handlePrev}
      >
        <span className={classes['prev-icon']}>
          <ChevronRightLineIcon size={ICON_SIZE} />
        </span>
      </button>
      <div className={classes.pagination}>
        <span className={classes.text}>{version}</span>
        <span className={classes.text}>/</span>
        <span className={classes.text}>{totalVersions}</span>
      </div>
      <button
        type="button"
        className={classes['switch-button']}
        disabled={version === totalVersions}
        onClick={handleNext}
      >
        <ChevronRightLineIcon size={ICON_SIZE} />
      </button>
    </div>
  );
};
