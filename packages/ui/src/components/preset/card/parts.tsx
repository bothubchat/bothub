import { Button } from '@/ui/components/button';
import { CloseIcon } from '@/ui/icons/close';
import { EditIcon } from '@/ui/icons/edit';
import { StarIcon } from '@/ui/icons/star';
import { part } from '@/ui/utils/part';

// The buttons of the `actions` of a PresetCard.

export const PresetCardFavoriteAction = part(Button)({
  variant: 'text',
  iconSize: 18,
  children: <StarIcon />,
});

export const PresetCardEditAction = part(Button)({
  variant: 'text',
  iconSize: 18,
  children: <EditIcon />,
});

export const PresetCardDeleteAction = part(Button)({
  variant: 'text',
  iconSize: 18,
  children: <CloseIcon />,
});
