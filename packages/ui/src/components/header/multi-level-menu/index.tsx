import { useCallback, useRef, useState } from 'react';
import { MultiLevelMenuAccordion } from './multi-level-menu-accordion';
import { TMenuItem } from './types';
import { useDropdownDismiss } from '@/ui/utils';
import { multiLevelMenuClasses } from './class-names';

interface IMultilevelMenu {
  config?: TMenuItem[];
}
export const MultilevelMenu: React.FC<IMultilevelMenu> = ({ config }) => {
  const menuItems = config;

  const [openAccordion, setOpenAccordion] = useState<number | null>(null);
  const ref = useRef<HTMLUListElement>(null);

  const handleCloseAccordion = useCallback(() => setOpenAccordion(null), []);

  // Listen to the document and the window only while an accordion is open.
  const isAnyAccordionOpen = openAccordion !== null;

  useDropdownDismiss(ref, handleCloseAccordion, isAnyAccordionOpen);

  const handleAccordionToggle = (index: number) => {
    setOpenAccordion((openAccordion) =>
      openAccordion === index ? null : index,
    );
  };
  return (
    <nav className={multiLevelMenuClasses.root}>
      <ul
        className={multiLevelMenuClasses.wrapper}
        ref={ref}
      >
        {menuItems &&
          menuItems.map((menuItem, indexMenuItem) => (
            <MultiLevelMenuAccordion
              accordionIndex={indexMenuItem}
              openAccordion={indexMenuItem === openAccordion}
              handleAccordionToggle={() => handleAccordionToggle(indexMenuItem)}
              handleCloseAccordion={handleCloseAccordion}
              menuItem={menuItem}
              key={indexMenuItem}
            />
          ))}
      </ul>
    </nav>
  );
};

export * from './styled';
