import { useCallback, useMemo, useState } from 'react';
import { presetRange, type DatePreset, type DirectionFilter, type TransactionFilters } from '@/domain';
import { useDebouncedValue } from './useDebouncedValue';

/** What the filter UI edits; converted to domain TransactionFilters for the query. */
export interface FilterState {
  direction: DirectionFilter;
  datePreset: DatePreset;
  dateFrom?: string;
  dateTo?: string;
  minAmount?: number;
  maxAmount?: number;
}

export const EMPTY_FILTERS: FilterState = { direction: 'all', datePreset: 'all' };

export function toQueryFilters(state: FilterState, query: string, now: Date = new Date()): TransactionFilters {
  const range = state.datePreset === 'range' ? { dateFrom: state.dateFrom, dateTo: state.dateTo } : presetRange(state.datePreset, now);
  const out: TransactionFilters = {};
  if (query.trim()) out.query = query.trim();
  if (state.direction !== 'all') out.direction = state.direction;
  if (range.dateFrom) out.dateFrom = range.dateFrom;
  if (range.dateTo) out.dateTo = range.dateTo;
  if (state.minAmount != null) out.minAmount = state.minAmount;
  if (state.maxAmount != null) out.maxAmount = state.maxAmount;
  return out;
}

export function useTransactionFilters(initial: Partial<FilterState> = {}) {
  const [filters, setFilters] = useState<FilterState>({ ...EMPTY_FILTERS, ...initial });
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 300);
  const queryFilters = useMemo(() => toQueryFilters(filters, debouncedQuery), [filters, debouncedQuery]);
  const clear = useCallback(() => setFilters(EMPTY_FILTERS), []);
  return { filters, setFilters, query, setQuery, queryFilters, clear };
}
