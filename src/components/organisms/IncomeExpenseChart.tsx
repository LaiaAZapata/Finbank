import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { G, Line, Path } from 'react-native-svg';
import { formatMoney, monthLong, monthShort, type Currency, type MonthlyTotals } from '@/domain';
import { useTheme } from '@/theme';
import { AppText } from '../atoms';

export interface IncomeExpenseChartProps {
  data: MonthlyTotals[];
  currency: Currency;
  width: number;
  height?: number;
}

/** Bar with 4px rounded top anchored to the baseline. */
function barPath(x: number, y: number, w: number, h: number, r = 4): string {
  if (h <= 0) return '';
  const rr = Math.min(r, h, w / 2);
  return `M${x} ${y + h}V${y + rr}Q${x} ${y} ${x + rr} ${y}H${x + w - rr}Q${x + w} ${y} ${x + w} ${y + rr}V${y + h}Z`;
}

function compact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}k`;
  return String(Math.round(n));
}

/**
 * Grouped bars: income vs expense for the last months. One axis, recessive grid,
 * legend above, tap a month to read exact values (touch replacement for hover).
 */
export function IncomeExpenseChart({ data, currency, width, height = 150 }: IncomeExpenseChartProps) {
  const t = useTheme();
  const [selected, setSelected] = useState(data.length - 1);
  const max = Math.max(1, ...data.map((d) => Math.max(d.income, d.expense)));
  const top = 8;
  const bottom = height - 4;
  const plotH = bottom - top;
  const group = width / Math.max(1, data.length);
  const barW = Math.min(14, group * 0.26);
  const gap = 2;
  const current = data[selected];

  const summary = data
    .map((d) => `${monthLong(d.month)}: ingresos ${formatMoney(d.income, currency)}, gastos ${formatMoney(d.expense, currency)}`)
    .join('. ');

  return (
    <View accessible accessibilityLabel={`Gráfico de ingresos y gastos. ${summary}`} testID="income-expense-chart">
      <View style={styles.legend}>
        <Legend color={t.chartIncome} label="Ingresos" />
        <Legend color={t.chartExpense} label="Gastos" />
        <AppText variant="caption" tone="subtle" style={{ marginLeft: 'auto' }}>
          máx. {compact(max)}
        </AppText>
      </View>
      <Svg width={width} height={height}>
        {[0.5, 1].map((f) => (
          <Line key={f} x1={0} x2={width} y1={bottom - plotH * f} y2={bottom - plotH * f} stroke={t.border} strokeWidth={1} strokeDasharray="3 5" />
        ))}
        <Line x1={0} x2={width} y1={bottom} y2={bottom} stroke={t.border} strokeWidth={1} />
        {data.map((d, i) => {
          const cx = group * i + group / 2;
          const hi = (d.income / max) * plotH;
          const he = (d.expense / max) * plotH;
          const dim = i !== selected ? 0.45 : 1;
          return (
            <G key={`${d.year}-${d.month}`} opacity={dim}>
              <Path d={barPath(cx - barW - gap / 2, bottom - hi, barW, hi)} fill={t.chartIncome} />
              <Path d={barPath(cx + gap / 2, bottom - he, barW, he)} fill={t.chartExpense} />
            </G>
          );
        })}
      </Svg>
      <View style={styles.months}>
        {data.map((d, i) => (
          <Pressable
            key={`${d.year}-${d.month}`}
            onPress={() => setSelected(i)}
            accessibilityRole="button"
            accessibilityState={{ selected: i === selected }}
            accessibilityLabel={`Ver ${monthLong(d.month)}`}
            style={[styles.month, { width: group }]}
            hitSlop={{ top: height, bottom: 8 }}
          >
            <AppText variant="caption" tone={i === selected ? 'default' : 'subtle'} style={i === selected ? styles.bold : undefined}>
              {monthShort(d.month)}
            </AppText>
          </Pressable>
        ))}
      </View>
      {current ? (
        <View style={[styles.readout, { backgroundColor: t.surfaceAlt }]}>
          <AppText variant="caption" tone="muted" style={[styles.bold, styles.readoutMonth]}>
            {monthLong(current.month)}
          </AppText>
          <View style={styles.readoutCol}>
            <AppText variant="caption" tone="muted">Ingresos</AppText>
            <AppText variant="caption" style={styles.bold}>{formatMoney(current.income, currency)}</AppText>
          </View>
          <View style={styles.readoutCol}>
            <AppText variant="caption" tone="muted">Gastos</AppText>
            <AppText variant="caption" style={styles.bold}>{formatMoney(current.expense, currency)}</AppText>
          </View>
        </View>
      ) : null}
    </View>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.swatch, { backgroundColor: color }]} />
      <AppText variant="caption" tone="muted">
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  legend: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 6 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 10, height: 10, borderRadius: 3 },
  months: { flexDirection: 'row' },
  month: { alignItems: 'center', paddingTop: 4, minHeight: 28 },
  bold: { fontFamily: 'Poppins_600SemiBold' },
  readout: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, marginTop: 6 },
  readoutMonth: { flexGrow: 1, textTransform: 'capitalize' },
  readoutCol: { alignItems: 'flex-end' },
});
