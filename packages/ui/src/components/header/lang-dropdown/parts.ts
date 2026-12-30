import { part } from '@/ui/utils/part';
import { headerLangDropdownClasses } from './class-names';

/** The list of HeaderLangDropdownItem in a HeaderLangDropdown. */
export const HeaderLangDropdownList = part('ul')({
  className: headerLangDropdownClasses.list,
});
