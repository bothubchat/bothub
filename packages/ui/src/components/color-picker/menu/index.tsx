import { useCallback, useEffect, useRef, useState } from 'react';
import {
  autoUpdate,
  flip,
  offset,
  shift,
  useFloating,
} from '@floating-ui/react';
import { createPortal } from 'react-dom';
import { NestedThemeScope } from '@/ui/theme/nested';
import { Button } from '@/ui/components/button';
import { TextField } from '@/ui/components/text-field';
import { CloseIcon } from '@/ui/icons/close';
import { SelectorIcon } from '@/ui/icons/selector';
import { useTheme } from '@/ui/theme';
import { hexToRgb } from '@/ui/utils/colors/hexToRgb';
import { hsvToRgb } from '@/ui/utils/colors/hsvToRgb';
import { rgbToHex } from '@/ui/utils/colors/rgbToHex';
import { rgbToHsv } from '@/ui/utils/colors/rgbToHsv';
import { useEventCallback } from '@/ui/utils/useEventCallback';
import { colorPickerMenuClasses as classes } from './class-names';

export type ColorPickerMenuChangeEventHandler = (hex: string) => unknown;
export type ColorPickerMenuEventHandler = () => unknown;

export interface ColorPickerMenuProps {
  color?: string;
  parentRef?: React.MutableRefObject<HTMLDivElement | null>;
  onChange?: ColorPickerMenuChangeEventHandler;
  onClose?: ColorPickerMenuEventHandler;
}

// [hue 0-360 deg, saturation 0-100 %, brightness 0-100 %]
type Hsv = [number, number, number];

const defaultHsv: Hsv = [180, 100, 100];

const hexToHsv = (hex: string): Hsv => {
  try {
    return rgbToHsv(hexToRgb(hex));
  } catch {
    return defaultHsv;
  }
};

const isSameHsv = (a: Hsv, b: Hsv) =>
  a[0] === b[0] && a[1] === b[1] && a[2] === b[2];

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

type GetDraggedHsv = (x: number, y: number, rect: DOMRect, prev: Hsv) => Hsv;

const getAreaHsv: GetDraggedHsv = (x, y, rect, [hue]) => [
  hue,
  clamp(Math.round((x / rect.width) * 100), 0, 100),
  clamp(Math.round(100 - (y / rect.height) * 100), 0, 100),
];

const getHueHsv: GetDraggedHsv = (x, _y, rect, [, saturation, brightness]) => [
  clamp(Math.round((x / rect.width) * 360), 0, 359),
  saturation,
  brightness,
];

/**
 * The menu of ColorPicker, in a portal next to it: a hex input, the
 * saturation and brightness area and the hue slider. Styled with an SCSS
 * module.
 */
export const ColorPickerMenu: React.FC<ColorPickerMenuProps> = ({
  color,
  parentRef,
  onChange,
  onClose,
}) => {
  const theme = useTheme();
  const initialColor = color ?? theme.colors.accent.primary;

  // Derived from the passed color without reporting it back: converting it
  // to HSV and back changes it slightly (#1c64f2 -> #1C63F2)
  const [hsv, setHsv] = useState<Hsv>(() => hexToHsv(initialColor));
  const [hexColor, setHexColor] = useState<string>(() =>
    initialColor.toUpperCase(),
  );
  const hsvRef = useRef(hsv);
  const stopDragRef = useRef<(() => void) | null>(null);

  const { refs, floatingStyles } = useFloating({
    placement: 'right-end',
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(8),
      flip({ fallbackAxisSideDirection: 'start' }),
      shift({ padding: 8 }),
    ],
  });

  const handleChange = useEventCallback(onChange);
  const handleClose = useEventCallback(onClose);

  const changeHsv = useCallback(
    (next: Hsv) => {
      if (isSameHsv(next, hsvRef.current)) {
        return;
      }

      const hex = rgbToHex(hsvToRgb(next));
      hsvRef.current = next;
      setHsv(next);
      setHexColor(hex);
      handleChange(hex);
    },
    [handleChange],
  );

  const startDrag = useCallback(
    (event: React.MouseEvent<HTMLDivElement>, getHsv: GetDraggedHsv) => {
      stopDragRef.current?.();

      // Measured once per drag instead of on every mousemove
      const rect = event.currentTarget.getBoundingClientRect();
      const update = (clientX: number, clientY: number) => {
        changeHsv(
          getHsv(clientX - rect.left, clientY - rect.top, rect, hsvRef.current),
        );
      };

      let frameId = 0;
      let lastMove: MouseEvent | null = null;
      const listeners = new AbortController();

      const stopDrag = () => {
        cancelAnimationFrame(frameId);
        listeners.abort();
        stopDragRef.current = null;
      };

      // At most one update per frame
      const handleMouseMove = (moveEvent: MouseEvent) => {
        lastMove = moveEvent;
        if (frameId) {
          return;
        }

        frameId = requestAnimationFrame(() => {
          frameId = 0;
          if (lastMove) {
            update(lastMove.clientX, lastMove.clientY);
          }
        });
      };

      const handleMouseUp = (upEvent: MouseEvent) => {
        update(upEvent.clientX, upEvent.clientY);
        stopDrag();
      };

      update(event.clientX, event.clientY);
      document.addEventListener('mousemove', handleMouseMove, {
        signal: listeners.signal,
      });
      document.addEventListener('mouseup', handleMouseUp, {
        signal: listeners.signal,
      });
      stopDragRef.current = stopDrag;
    },
    [changeHsv],
  );

  // Don't leave document listeners behind when closed in the middle of a drag
  useEffect(() => () => stopDragRef.current?.(), []);

  const handleColorInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value.toUpperCase();
      if (!/^#[\dABCDEF]{0,6}$/.test(val)) {
        return;
      }

      setHexColor(val);

      if (val.length === 7) {
        const next = hexToHsv(val);
        hsvRef.current = next;
        setHsv(next);
        handleChange(val);
      }
    },
    [handleChange],
  );

  const handleFocusInput = useCallback(() => {
    setHexColor('#');
  }, []);

  useEffect(() => {
    refs.setReference(parentRef?.current ?? null);
  }, [parentRef, refs]);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;

      if (
        !parentRef?.current?.contains(target) &&
        !refs.floating.current?.contains(target)
      ) {
        handleClose();
      }
    };

    window.addEventListener('click', handleOutsideClick);
    return () => {
      window.removeEventListener('click', handleOutsideClick);
    };
  }, [handleClose, parentRef, refs.floating]);

  const [hue, saturation, brightness] = hsv;
  const hueColor = `hsl(${hue}, 100%, 50%)`;

  return createPortal(
    <NestedThemeScope>
      <div
        ref={refs.setFloating}
        className={classes.root}
        style={floatingStyles}
      >
        <div className={classes.header}>
          <div className={classes['header-left']}>
            <TextField
              variant="secondary"
              className={classes['hex-code-input']}
              value={hexColor}
              onInput={handleColorInput}
              onFocus={handleFocusInput}
            />
            <div
              className={classes.preview}
              style={{ backgroundColor: hexColor }}
            />
          </div>
          <Button
            variant="text"
            onClick={onClose}
          >
            <CloseIcon />
          </Button>
        </div>
        <div
          className={classes.area}
          style={{
            background: `
          linear-gradient(to right, white, ${hueColor}),
          linear-gradient(to top, black, transparent)
        `,
          }}
          onMouseDown={(e) => startDrag(e, getAreaHsv)}
        >
          <div
            className={classes.selector}
            style={
              {
                '--selector-x': saturation,
                '--selector-y': 100 - brightness,
              } as React.CSSProperties
            }
          >
            <SelectorIcon />
          </div>
        </div>
        <div
          className={classes['hue-slider']}
          onMouseDown={(e) => startDrag(e, getHueHsv)}
        >
          <div
            className={classes.selector}
            style={
              {
                '--selector-x': (hue / 360) * 100,
                '--selector-y': 50,
              } as React.CSSProperties
            }
          >
            <SelectorIcon />
          </div>
        </div>
      </div>
    </NestedThemeScope>,
    document.body,
  );
};
