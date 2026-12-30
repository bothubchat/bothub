import React from 'react';

// Like Omit, but keeps the variants of a union apart.
type OmitKeys<Type, Keys> = {
  [Key in keyof Type as Key extends Keys ? never : Key]: Type[Key];
};

// Partial: what the part sets itself (`variant` of a Typography) is optional.
type PartProps<Target extends React.ElementType, Props> = OmitKeys<
  Partial<React.ComponentPropsWithRef<Target>>,
  keyof Props | 'as'
> &
  Props;

export interface Part<
  Target extends React.ElementType,
  Props extends object = object,
> {
  <As extends React.ElementType>(
    props: { as: As } & OmitKeys<
      React.ComponentPropsWithRef<As>,
      keyof Props | 'as'
    > &
      Props,
  ): React.ReactElement;
  (
    props: { as?: keyof React.JSX.IntrinsicElements } & PartProps<
      Target,
      Props
    >,
  ): React.ReactElement;
  /** `as` changes the element of the part and keeps its class. */
  acceptsAs: true;
  displayName?: string;
}

interface AnyProps {
  as?: React.ElementType;
  className?: string;
  style?: React.CSSProperties;
  [name: string]: unknown;
}

const isPart = (target: React.ElementType): boolean =>
  typeof target === 'function' && 'acceptsAs' in target;

/**
 * A part of a component an app can use on its own (`TextFieldLabel`): an
 * element or a component with the class of an SCSS module and props of its
 * own.
 *
 *     export const TextFieldLabel = part(Typography)({
 *       variant: 'input-sm',
 *       className: classes.label,
 *     });
 *
 * They win over the given props, but `className` is added to the given one.
 * Props with `$` are for the function and stay out of the DOM, `as` changes
 * the element. A part of a part gives both to the inner one, whose class
 * stays.
 */
export const part =
  <Target extends React.ElementType>(target: Target) =>
  <Props extends object = object>(
    own:
      | (Partial<React.ComponentPropsWithRef<Target>> & { className?: string })
      | ((
          props: PartProps<Target, Props> & { style?: React.CSSProperties },
        ) => Partial<React.ComponentPropsWithRef<Target>> & {
          className?: string;
        }),
  ): Part<Target, Props> => {
    const getOwnProps = own as AnyProps | ((props: AnyProps) => AnyProps);
    const extendsPart = isPart(target);

    const Component = (props: AnyProps) => {
      const ownProps =
        typeof getOwnProps === 'function' ? getOwnProps(props) : getOwnProps;
      const { as, ...merged } = { ...props, ...ownProps };
      const Element = (
        extendsPart ? target : (as ?? target)
      ) as React.ElementType;
      const elementProps = extendsPart
        ? { ...merged, ...(as && { as }) }
        : Object.fromEntries(
            Object.entries(merged).filter(([name]) => !name.startsWith('$')),
          );

      return (
        <Element
          {...elementProps}
          className={
            [ownProps.className, props.className].filter(Boolean).join(' ') ||
            undefined
          }
        />
      );
    };
    Component.acceptsAs = true as const;
    if (typeof getOwnProps === 'object') {
      Component.displayName = getOwnProps.className;
    }

    return Component as Part<Target, Props>;
  };
