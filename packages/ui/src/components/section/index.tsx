import React from 'react';
// Container first: its CSS comes before the section's.
import { Container } from '@/ui/components/container';
import bgLinesImage from './assets/bg-lines.svg';
import { sectionProperties } from './properties';
import classes from './styles.module.scss';

export interface SectionProps extends React.ComponentProps<'div'> {
  disableContainer?: boolean;
  bg?: React.ReactNode;
  bgLines?: boolean;
  fullHeight?: boolean;
}

// Rendered by a styled() wrapper with `forwardedAs`, like the styled
// component it replaces.
type SectionElementProps = SectionProps & { as?: React.ElementType };

const bgLinesValue = `url(${JSON.stringify(bgLinesImage)})`;

/**
 * A page section: the page background, optionally with the background
 * lines or a `bg` node behind the children, which go in a Container.
 * Styled with an SCSS module.
 */
export const Section: React.FC<SectionProps> = ({
  disableContainer = false,
  bg = null,
  bgLines = false,
  fullHeight = false,
  children,
  ...props
}) => {
  const {
    as: Component = 'section',
    className,
    style,
    ...elementProps
  } = props as SectionElementProps;

  let containerNode: React.ReactNode;
  if (disableContainer) {
    containerNode = children;
  } else {
    containerNode = (
      <Container
        className={fullHeight ? classes['container-full-height'] : undefined}
      >
        {children}
      </Container>
    );
  }

  let childrenNode: React.ReactNode;
  if (bg === null) {
    childrenNode = containerNode;
  } else {
    childrenNode = (
      <>
        {bg}
        <div
          className={
            fullHeight
              ? `${classes.content} ${classes['content-full-height']}`
              : classes.content
          }
        >
          {containerNode}
        </div>
      </>
    );
  }

  const classNames = [
    classes.root,
    bgLines && classes['bg-lines'],
    bg !== null && classes.bg,
    fullHeight && classes['full-height'],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Component
      {...elementProps}
      className={classNames}
      style={
        bgLines
          ? { [sectionProperties.bgLines]: bgLinesValue, ...style }
          : style
      }
    >
      {childrenNode}
    </Component>
  );
};
