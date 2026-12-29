import type React from 'react';
import { scaleValue } from '@/ui/styles/scale/static';

/** Custom properties the logos set inline for their size. */
export const logoProperties = {
  width: '--bothub-logo-width',
  height: '--bothub-logo-height',
} as const;

/**
 * The size of a logo, px. The former styled component interpolated it into
 * its CSS, where BothubStyleSheetManager scaled it; inline it is scaled the
 * same way here. Custom properties read by the logo class, so the size keeps
 * the specificity of a class.
 */
export const getLogoSizeStyle = (
  width: number,
  height: number,
): React.CSSProperties =>
  ({
    [logoProperties.width]: scaleValue('width', `${width}px`),
    [logoProperties.height]: scaleValue('height', `${height}px`),
  }) as React.CSSProperties;
