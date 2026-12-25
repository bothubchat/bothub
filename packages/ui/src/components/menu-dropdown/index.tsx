import { useState, useCallback, useRef } from 'react';
import { animated, useTransition } from '@react-spring/web';
import { MenuIcon } from '@/ui/icons/menu';
import { CloseIcon } from '@/ui/icons/close';
import { useOnClickOutside } from '@/ui/utils';
import { Button } from '@/ui/components/button';
import { Scrollbar } from '../scrollbar';
import { MenuDropdownProvider } from './context';
import { menuDropdownClasses as classes } from './class-names';

export type MenuDropdownProps = React.ComponentProps<'div'> & {
  disabled?: boolean;
  $isAdmin?: boolean;
};

// What a styled() wrapper may pass on besides the div props: with
// `forwardedAs` it picks the root element as `as`, like it did when
// MenuDropdown rendered a styled root. `theme` and `forwardedAs` never
// reached the DOM.
type StyledComponentProps = {
  as?: React.ElementType;
  forwardedAs?: unknown;
  theme?: unknown;
};

/**
 * A menu button that opens a block with the menu under it. Styled with an
 * SCSS module.
 */
export const MenuDropdown: React.FC<MenuDropdownProps> = ({
  children,
  disabled = false,
  ...props
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const menuDropdownRef = useRef<HTMLDivElement>(null);
  const handleToggle = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  const Icon = isOpen ? CloseIcon : MenuIcon;

  // Listen for outside clicks only while the dropdown is open
  useOnClickOutside(menuDropdownRef, () => setIsOpen(false), isOpen);

  const dropdownTransition = useTransition(isOpen, {
    from: { scale: 0.85, opacity: 0 },
    enter: { opacity: 1, scale: 1 },
    leave: { scale: 0.85, opacity: 0 },
    config: { duration: 135 },
  });

  const {
    as: Component = 'div',
    ...rootProps
  }: typeof props & StyledComponentProps = props;
  // Transient, it never reached the DOM.
  delete rootProps.$isAdmin;
  delete rootProps.forwardedAs;
  delete rootProps.theme;

  return (
    <MenuDropdownProvider
      isOpen={isOpen}
      setIsOpen={setIsOpen}
    >
      <Component
        {...rootProps}
        ref={menuDropdownRef}
      >
        <Button
          className={classes['toggle-button']}
          disabled={disabled}
          aria-expanded={isOpen}
          onClick={handleToggle}
        >
          <Icon />
        </Button>
        {dropdownTransition(
          (style, item) =>
            item && (
              <animated.div
                className={classes.block}
                style={style}
              >
                <Scrollbar
                  variant="secondary"
                  className={classes.scrollbar}
                >
                  <div>{children}</div>
                </Scrollbar>
              </animated.div>
            ),
        )}
      </Component>
    </MenuDropdownProvider>
  );
};
