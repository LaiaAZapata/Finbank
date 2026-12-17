import { Text, type TextProps, type TextStyle } from 'react-native';
import { useResponsive } from '@/hooks/useResponsive';
import { fonts, useTheme } from '@/theme';

export type TextVariant = 'display' | 'h1' | 'h2' | 'h3' | 'body' | 'bodyStrong' | 'caption' | 'label' | 'overline';
export type TextTone = 'default' | 'muted' | 'subtle' | 'primary' | 'income' | 'danger' | 'inverse' | 'onPrimary';

const VARIANTS: Record<TextVariant, TextStyle> = {
  display: { fontFamily: fonts.black, fontSize: 34, lineHeight: 42, letterSpacing: -0.5 },
  h1: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 32 },
  h2: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 26 },
  h3: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22 },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22 },
  bodyStrong: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22 },
  caption: { fontFamily: fonts.regular, fontSize: 12.5, lineHeight: 18 },
  label: { fontFamily: fonts.medium, fontSize: 13.5, lineHeight: 19 },
  overline: { fontFamily: fonts.semibold, fontSize: 11.5, lineHeight: 16, letterSpacing: 0.8, textTransform: 'uppercase' },
};

export interface AppTextProps extends TextProps {
  variant?: TextVariant;
  tone?: TextTone;
  align?: TextStyle['textAlign'];
}

export function AppText({ variant = 'body', tone = 'default', align, style, ...rest }: AppTextProps) {
  const t = useTheme();
  const { scale } = useResponsive();
  const color: Record<TextTone, string> = {
    default: t.text,
    muted: t.textMuted,
    subtle: t.textSubtle,
    primary: t.primary,
    income: t.income,
    danger: t.danger,
    inverse: t.bg,
    onPrimary: t.onPrimary,
  };
  const base = VARIANTS[variant];
  return (
    <Text
      maxFontSizeMultiplier={1.6}
      style={[
        base,
        { color: color[tone], fontSize: (base.fontSize ?? 15) * scale, lineHeight: (base.lineHeight ?? 22) * scale },
        align ? { textAlign: align } : null,
        style,
      ]}
      {...rest}
    />
  );
}
