import { styled } from 'styled-components';
import { Button } from '@/ui/components/button';
import { referralsClasses } from './class-names';

// Referrals renders plain elements with the classes of `styles.module.scss`.
// The styled parts below are kept for compatibility: they add those classes
// and no rules of their own.

/** @deprecated Use `Referrals`. */
export const ReferralsStyled = styled.div.attrs({
  className: referralsClasses.root,
})``;

/** @deprecated Use `Referrals`. */
export const ReferralList = styled.div.attrs({
  className: referralsClasses.list,
})``;

/** @deprecated Use `Referrals` with `create`. */
export const ReferralsButtons = styled.div.attrs({
  className: referralsClasses.buttons,
})``;

/**
 * The `create` button of Referrals: a `small` Button, full width on a phone.
 * Its component id is its class, so `${CreateReferralButton}` still selects
 * it; called without a template literal, so that
 * babel-plugin-styled-components doesn't replace the id.
 */
export const CreateReferralButton = styled(Button)
  .attrs({ size: 'small', className: referralsClasses['create-button'] })
  .withConfig({ componentId: referralsClasses['create-button'] })({});
