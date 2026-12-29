// The CSS of Scrollbar first: the classes of its scrolling element and of
// its wrapper override their overflow and width at the same specificity. Its
// module, not the component: a bundler keeps a bare import only of a file
// with side effects, and the package marks the compiled SCSS (`*.scss.js`)
// so.
import '@/ui/components/scrollbar/styles.module.scss';
import React from 'react';
import {
  Scrollbar,
  ScrollbarShadow,
  ScrollbarShadowProps,
  ScrollbarShadowsProps,
} from '@/ui/components/scrollbar';
import { themeVariableName } from '@/ui/theme/vars';
import classes from './styles.module.scss';

export interface MessageButtonsProps extends React.ComponentProps<'div'> {
  scrollShadows?: ScrollbarShadowProps;
}

// One object for every render: the context of the Scrollbar stays the same.
const defaultScrollShadows: ScrollbarShadowsProps = {
  color: `var(${themeVariableName('colors.grayScale.gray4')})`,
  left: <ScrollbarShadow side="left" />,
  right: <ScrollbarShadow side="right" />,
};

export const MessageButtons: React.FC<MessageButtonsProps> = ({
  scrollShadows,
  className,
  children,
  // A styled() wrapper with `forwardedAs` picks the element, as it did when
  // MessageButtons rendered a styled component.
  as: Component = 'div',
  ...props
}: MessageButtonsProps & { as?: React.ElementType }) => (
  <Component
    {...props}
    className={className ? `${classes.root} ${className}` : classes.root}
  >
    <Scrollbar
      className={classes.scroller}
      variant="secondary"
      scrollShadows={
        scrollShadows
          ? { ...defaultScrollShadows, ...scrollShadows }
          : defaultScrollShadows
      }
    >
      <div className={classes.content}>{children}</div>
    </Scrollbar>
  </Component>
);
