import { useRef, useState } from 'react';
import { Typography } from '@/ui/components/typography';
import { colorPickerClasses as classes } from './class-names';
import { ColorPickerMenu } from './menu';

export type ColorPickerChangeEventHandler = (color: string) => unknown;

export interface ColorPickerProps {
  label?: string;
  preview?: boolean;
  color?: string;
  onChange?: ColorPickerChangeEventHandler;
}

/**
 * A button with a hex color and its preview that opens a menu to pick a
 * color. Styled with an SCSS module.
 */
export const ColorPicker: React.FC<ColorPickerProps> = ({
  label,
  preview = true,
  color = '#1c64f2',
  onChange,
}) => {
  const ref = useRef<HTMLDivElement>(null);

  const [open, setOpen] = useState<boolean>(false);

  return (
    <div
      ref={ref}
      className={classes.root}
    >
      {label && <Typography variant="body-l-medium">{label}</Typography>}
      <button
        className={
          open
            ? `${classes.bottom} ${classes['bottom-active']}`
            : classes.bottom
        }
        type="button"
        onClick={(event) => {
          event.preventDefault();
          setOpen(!open);
        }}
      >
        <Typography
          variant="body-l-medium"
          className={classes.hex}
        >
          {color}
        </Typography>
        {preview && (
          <div
            className={classes.preview}
            style={{ backgroundColor: color }}
          />
        )}
      </button>
      {open && (
        <ColorPickerMenu
          color={color}
          parentRef={ref}
          onChange={onChange}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
};
