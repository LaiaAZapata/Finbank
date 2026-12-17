import { StyleSheet, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, Rect } from 'react-native-svg';
import type { Card } from '@/domain';
import { brand } from '@/theme';
import { AppText, Icon, LogoMark } from '../atoms';

export interface CreditCardProps {
  card: Card;
  width: number;
}

/** FinBank card: sky-blue base, thick navy arc band, lighter circle bottom-left, logo and contactless. */
export function CreditCard({ card, width }: CreditCardProps) {
  const height = Math.round(width * 0.62);
  return (
    <View
      style={[styles.wrap, { width, height }]}
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Tarjeta de crédito ${card.network === 'visa' ? 'Visa' : 'Mastercard'} terminada en ${card.last4}`}
    >
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs>
          <ClipPath id={`clip-${card.id}`}>
            <Rect width={width} height={height} rx={20} />
          </ClipPath>
        </Defs>
        <G clipPath={`url(#clip-${card.id})`}>
          <Rect width={width} height={height} fill={brand.sky} />
          <Circle cx={width * 0.15} cy={height * 1.2} r={width * 0.5} fill="none" stroke={brand.navy} strokeWidth={width * 0.22} />
          <Circle cx={width * 0.1} cy={height * 1.1} r={width * 0.26} fill={brand.skyLight} />
        </G>
      </Svg>
      <View style={styles.top}>
        <View style={styles.logoChip}>
          <LogoMark size={26} />
        </View>
        <Icon name="contactless" size={26} color="#FFFFFF" strokeWidth={2.2} />
      </View>
      <View style={styles.bottom}>
        <AppText variant="h3" style={styles.white}>
          •••• {card.last4}
        </AppText>
        <View style={styles.meta}>
          <AppText variant="caption" style={styles.white}>
            {card.holder}
          </AppText>
          <AppText variant="caption" style={styles.white}>
            {card.expiry} · {card.network.toUpperCase()}
          </AppText>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: 20, overflow: 'hidden', padding: 18, justifyContent: 'space-between' },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  logoChip: { borderRadius: 8, overflow: 'hidden' },
  bottom: { alignItems: 'flex-end', gap: 2 },
  meta: { alignItems: 'flex-end' },
  white: { color: '#FFFFFF' },
});
