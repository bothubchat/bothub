import { Button } from '@/ui/components/button';
import { part } from '@/ui/utils/part';
import { referralsClasses } from './class-names';

/** The `create` button of Referrals: a `small` Button, full width on a phone. */
export const CreateReferralButton = part(Button)({
  size: 'small',
  className: referralsClasses['create-button'],
});
