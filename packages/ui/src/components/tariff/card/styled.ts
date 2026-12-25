import { styled } from 'styled-components';
import { Button } from '@/ui/components/button';
import { ArrowNarrowRightIcon } from '@/ui/icons/arrow-narrow-right';
import { tariffCardClasses } from './class-names';

// The public styled parts of TariffCard. The apps render them and wrap them
// in styled() (`styled(TariffCardEnterpriseButton).attrs({ component:
// 'button' })`): they add the classes of `styles.module.scss` and no rules of
// their own, and their component id is that class, so `${TariffCardArrow}`
// still selects them. Called without a template literal, so that
// babel-plugin-styled-components doesn't replace the ids.

/** The `button` of an ENTERPRISE card: a `primary-transparent` link. */
export const TariffCardEnterpriseButton = styled(Button)
  .attrs({
    component: 'a',
    variant: 'primary-transparent',
    className: tariffCardClasses['enterprise-button'],
  })
  .withConfig({ componentId: tariffCardClasses['enterprise-button'] })({});

/** An arrow up and to the right, for TariffCardEnterpriseButton. */
export const TariffCardArrow = styled(ArrowNarrowRightIcon)
  .attrs({ className: tariffCardClasses.arrow })
  .withConfig({ componentId: tariffCardClasses.arrow })({});
