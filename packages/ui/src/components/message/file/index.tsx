import React from 'react';
import {
  getMessageFileClassName,
  getMessageFileTileProps,
  messageFileClasses as classes,
} from './class-names';
import { getFileKind } from './kind';

export interface MessageFileProps extends React.ComponentProps<'a'> {
  /** Своё содержимое плитки вместо расширения */
  icon?: React.ReactNode;
  /** Адрес превью: картинка показывается миниатюрой вместо плитки */
  preview?: string;
  name: React.ReactNode;
  size: React.ReactNode;
}

// Длинное имя показываем с конца: по расширению и хвосту файл узнают
const NAME_LIMIT = 32;

// What a styled() wrapper may pass on besides the link props: with
// `forwardedAs` it picks the root element as `as`, like it did when
// MessageFile rendered a styled root. `theme` never reached the DOM.
type StyledComponentProps = { as?: React.ElementType; theme?: unknown };

/**
 * Карточка файла: плитка с типом или миниатюра, имя и размер. Styled with an
 * SCSS module; `className`, `style` and the other props go to the link.
 */
export const MessageFile: React.FC<MessageFileProps> = ({
  icon,
  preview,
  name,
  size,
  className,
  ...props
}) => {
  const kind = getFileKind(typeof name === 'string' ? name : '');
  const rootClassName = getMessageFileClassName(!!preview);
  const {
    as: Component = 'a',
    ...elementProps
  }: typeof props & StyledComponentProps = props;
  delete elementProps.theme;

  return (
    <Component
      {...elementProps}
      className={className ? `${rootClassName} ${className}` : rootClassName}
    >
      {preview ? (
        <img
          className={classes.preview}
          src={preview}
          alt=""
        />
      ) : (
        <span
          {...getMessageFileTileProps(kind.tint)}
          aria-hidden
        >
          {icon ?? kind.label}
        </span>
      )}
      <div className={classes.info}>
        {typeof name === 'string' && (
          <span className={classes.name}>
            {name.length > NAME_LIMIT && '...'}
            {name.slice(-NAME_LIMIT)}
          </span>
        )}
        {typeof name !== 'string' && name}
        {typeof size === 'string' && (
          <span className={classes.size}>{size}</span>
        )}
        {typeof size !== 'string' && size}
      </div>
    </Component>
  );
};

export * from './styled';
export * from './kind';
