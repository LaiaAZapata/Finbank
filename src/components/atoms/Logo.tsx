import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { AppText } from './AppText';

const MARK = `<svg viewBox="0 0 100 100"><rect width="100" height="100" rx="23" fill="#0A7CC4"/><path d="M28 84V47a27 27 0 0 1 54 0v37H66V47a11 11 0 0 0-22 0v37z" fill="#FF6A13"/><rect x="16" y="52" width="40" height="13" fill="#FFFFFF"/><rect x="66" y="64" width="16" height="20" fill="#E6195C"/><path d="M44 84a14 14 0 0 1 14-14v14z" fill="#37C3C8"/></svg>`;

/** The FinBank mark: a lowercase "f" built from the brand arch. */
export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <View accessible accessibilityRole="image" accessibilityLabel="FinBank">
      <SvgXml xml={MARK} width={size} height={size} />
    </View>
  );
}

export function Logo({ size = 36, color }: { size?: number; color?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }} accessible accessibilityLabel="FinBank">
      <LogoMark size={size} />
      <AppText variant="h2" style={[{ fontFamily: 'Poppins_800ExtraBold', fontSize: size * 0.62, lineHeight: size * 0.8 }, color ? { color } : null]}>
        FinBank
      </AppText>
    </View>
  );
}
