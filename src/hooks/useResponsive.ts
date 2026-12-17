import { useWindowDimensions } from 'react-native';

/**
 * Size classes from the spec: small ≈ 320×426dp, normal ≈ 320×470dp, large ≈ 480×640dp.
 * Layout adapts by class (spacing, type scale, columns) instead of scaling pixels blindly.
 */
export type SizeClass = 'small' | 'normal' | 'large';

export function sizeClassFor(width: number, height: number): SizeClass {
  if (width >= 480 && height >= 640) return 'large';
  if (height < 470 || width < 340) return 'small';
  return 'normal';
}

export interface Responsive {
  width: number;
  height: number;
  size: SizeClass;
  /** Multiplier for type and spacing. */
  scale: number;
  /** Horizontal screen padding. */
  gutter: number;
  /** Max content width so large screens don't stretch lines. */
  maxWidth: number;
  /** Columns for grids (results grid, account cards). */
  columns: number;
  compact: boolean;
}

export function responsiveFor(width: number, height: number): Responsive {
  const size = sizeClassFor(width, height);
  const scale = size === 'small' ? 0.9 : size === 'large' ? 1.08 : 1;
  return {
    width,
    height,
    size,
    scale,
    gutter: size === 'small' ? 14 : size === 'large' ? 28 : 20,
    maxWidth: size === 'large' ? 720 : 560,
    columns: width >= 720 ? 3 : width >= 480 ? 2 : 1,
    compact: size === 'small',
  };
}

export function useResponsive(): Responsive {
  const { width, height } = useWindowDimensions();
  return responsiveFor(width, height);
}
