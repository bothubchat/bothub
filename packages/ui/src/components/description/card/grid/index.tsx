import React from 'react';
import classes from './styles.module.scss';

export interface DescriptionCardGridProps extends React.PropsWithChildren {
  className?: string;
  columns?: number;
}

/** The custom property a grid sets inline for an uncommon `columns`. */
const columnsProperty = '--bothub-description-card-grid-columns';

const columnsClassNames = classes as Readonly<
  Record<string, string | undefined>
>;

/**
 * A grid of DescriptionCard: `columns` columns on desktop, two on tablets,
 * one on phones. Styled with an SCSS module, renders in React Server
 * Components too.
 */
export const DescriptionCardGrid: React.FC<DescriptionCardGridProps> = ({
  className,
  columns = 2,
  children,
}) => {
  const columnsClassName = columnsClassNames[`columns-${columns}`];
  const classNames = [classes.root, columnsClassName, className]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={classNames}
      style={
        columnsClassName === undefined
          ? ({ [columnsProperty]: columns } as React.CSSProperties)
          : undefined
      }
    >
      {children}
    </div>
  );
};
