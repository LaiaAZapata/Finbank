import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { isValidISODate, parseAmount, type Currency, type DatePreset, type DirectionFilter } from '@/domain';
import { EMPTY_FILTERS, type FilterState } from '@/hooks/useTransactionFilters';
import { AppText, Button, Chip, TextField } from '../atoms';
import { BottomSheet } from './BottomSheet';

export interface FiltersSheetProps {
  visible: boolean;
  value: FilterState;
  currency: Currency;
  onApply: (value: FilterState) => void;
  onClose: () => void;
}

const DIRECTIONS: { key: DirectionFilter; label: string }[] = [
  { key: 'all', label: 'Todos' },
  { key: 'in', label: 'Ingresos' },
  { key: 'out', label: 'Gastos' },
];

const PRESETS: { key: DatePreset; label: string }[] = [
  { key: 'all', label: 'Todo' },
  { key: 'today', label: 'Hoy' },
  { key: '7d', label: '7 días' },
  { key: 'month', label: 'Este mes' },
  { key: 'range', label: 'Rango' },
];

type Errors = Partial<Record<'dateFrom' | 'dateTo' | 'min' | 'max', string>>;

/** Filters for one account's movements. No account filter: the account was chosen before. */
export function FiltersSheet({ visible, value, currency, onApply, onClose }: FiltersSheetProps) {
  const [draft, setDraft] = useState<FilterState>(value);
  const [min, setMin] = useState(value.minAmount?.toString() ?? '');
  const [max, setMax] = useState(value.maxAmount?.toString() ?? '');
  const [errors, setErrors] = useState<Errors>({});

  useEffect(() => {
    if (visible) {
      setDraft(value);
      setMin(value.minAmount?.toString() ?? '');
      setMax(value.maxAmount?.toString() ?? '');
      setErrors({});
    }
  }, [visible, value]);

  const apply = () => {
    const next: Errors = {};
    const minN = min ? parseAmount(min) : undefined;
    const maxN = max ? parseAmount(max) : undefined;
    if (minN === null) next.min = 'Monto inválido';
    if (maxN === null) next.max = 'Monto inválido';
    if (minN != null && maxN != null && minN > maxN) next.max = 'Debe ser mayor que el mínimo';
    if (draft.datePreset === 'range') {
      if (draft.dateFrom && !isValidISODate(draft.dateFrom)) next.dateFrom = 'Usa el formato AAAA-MM-DD';
      if (draft.dateTo && !isValidISODate(draft.dateTo)) next.dateTo = 'Usa el formato AAAA-MM-DD';
      if (!next.dateFrom && !next.dateTo && draft.dateFrom && draft.dateTo && draft.dateFrom > draft.dateTo) next.dateTo = 'Debe ser posterior a "Desde"';
    }
    setErrors(next);
    if (Object.keys(next).length) return;
    onApply({
      ...draft,
      dateFrom: draft.datePreset === 'range' ? draft.dateFrom || undefined : undefined,
      dateTo: draft.datePreset === 'range' ? draft.dateTo || undefined : undefined,
      minAmount: minN ?? undefined,
      maxAmount: maxN ?? undefined,
    });
  };

  const symbol = currency === 'USD' ? 'US$' : 'RD$';

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Filtros"
      testID="filters-sheet"
      footer={
        <View style={styles.footer}>
          <Button
            label="Limpiar"
            variant="ghost"
            onPress={() => {
              setDraft(EMPTY_FILTERS);
              setMin('');
              setMax('');
              setErrors({});
            }}
            style={{ flex: 1 }}
          />
          <Button label="Ver resultados" onPress={apply} style={{ flex: 2 }} testID="apply-filters" />
        </View>
      }
    >
      <Section title="Tipo">
        <View style={styles.chips} accessibilityRole="radiogroup">
          {DIRECTIONS.map((d) => (
            <Chip key={d.key} label={d.label} selected={draft.direction === d.key} onPress={() => setDraft((s) => ({ ...s, direction: d.key }))} />
          ))}
        </View>
      </Section>
      <Section title="Fecha">
        <View style={styles.chips} accessibilityRole="radiogroup">
          {PRESETS.map((p) => (
            <Chip key={p.key} label={p.label} selected={draft.datePreset === p.key} onPress={() => setDraft((s) => ({ ...s, datePreset: p.key }))} />
          ))}
        </View>
        {draft.datePreset === 'range' ? (
          <View style={styles.row}>
            <View style={styles.half}>
              <TextField
                label="Desde"
                placeholder="2026-11-01"
                value={draft.dateFrom ?? ''}
                onChangeText={(v) => setDraft((s) => ({ ...s, dateFrom: v }))}
                keyboardType="numbers-and-punctuation"
                maxLength={10}
                error={errors.dateFrom}
                icon="cal"
              />
            </View>
            <View style={styles.half}>
              <TextField
                label="Hasta"
                placeholder="2026-11-30"
                value={draft.dateTo ?? ''}
                onChangeText={(v) => setDraft((s) => ({ ...s, dateTo: v }))}
                keyboardType="numbers-and-punctuation"
                maxLength={10}
                error={errors.dateTo}
                icon="cal"
              />
            </View>
          </View>
        ) : null}
      </Section>
      <Section title="Monto">
        <View style={styles.row}>
          <View style={styles.half}>
            <TextField label="Mínimo" placeholder="0" prefix={symbol} value={min} onChangeText={(v) => setMin(v.replace(/[^0-9.]/g, ''))} keyboardType="decimal-pad" error={errors.min} testID="min-amount" />
          </View>
          <View style={styles.half}>
            <TextField label="Máximo" placeholder="Sin límite" prefix={symbol} value={max} onChangeText={(v) => setMax(v.replace(/[^0-9.]/g, ''))} keyboardType="decimal-pad" error={errors.max} testID="max-amount" />
          </View>
        </View>
      </Section>
    </BottomSheet>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 10 }}>
      <AppText variant="h3" accessibilityRole="header">
        {title}
      </AppText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  row: { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  half: { flex: 1, minWidth: 130 },
  footer: { flexDirection: 'row', gap: 10 },
});
