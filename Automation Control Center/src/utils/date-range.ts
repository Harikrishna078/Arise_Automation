export type DateRangePreset = 'today' | '7d' | '30d' | 'custom';

export interface DateRangeValue {
  preset: DateRangePreset;
  dateFrom: string;
  dateTo: string;
}

/** Format a Date as YYYY-MM-DD (local calendar day). */
export function toDateInputValue(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function presetToDateRange(preset: DateRangePreset, ref = new Date()): { dateFrom: string; dateTo: string } {
  const dateTo = toDateInputValue(ref);
  if (preset === 'today') {
    return { dateFrom: dateTo, dateTo };
  }
  const from = new Date(ref);
  if (preset === '7d') {
    from.setDate(from.getDate() - 6);
  } else if (preset === '30d') {
    from.setDate(from.getDate() - 29);
  } else {
    return { dateFrom: '', dateTo: '' };
  }
  return { dateFrom: toDateInputValue(from), dateTo };
}

export function resolveDateRange(
  preset: string,
  dateFrom?: string,
  dateTo?: string,
): DateRangeValue {
  const p = (['today', '7d', '30d', 'custom'].includes(preset) ? preset : '7d') as DateRangePreset;
  if (p === 'custom' && dateFrom && dateTo) {
    return { preset: p, dateFrom, dateTo };
  }
  const range = presetToDateRange(p);
  return { preset: p, ...range };
}

export function formatDateRangeLabel(value: DateRangeValue): string {
  if (value.preset === 'today') return 'Today';
  if (value.preset === '7d') return 'Last 7 days';
  if (value.preset === '30d') return 'Last 30 days';
  if (value.dateFrom && value.dateTo) {
    return `${value.dateFrom} → ${value.dateTo}`;
  }
  return 'Custom range';
}

/** True when run startedAt (ISO) falls within [dateFrom, dateTo] inclusive (calendar days). */
export function isRunInDateRange(startedAt: string, dateFrom: string, dateTo: string): boolean {
  if (!dateFrom && !dateTo) return true;
  const runDay = startedAt.slice(0, 10);
  if (dateFrom && runDay < dateFrom) return false;
  if (dateTo && runDay > dateTo) return false;
  return true;
}

export function dateRangeFromFilters(filters: {
  dateRange?: string;
  dateFrom?: string;
  dateTo?: string;
}): DateRangeValue {
  return resolveDateRange(filters.dateRange ?? '7d', filters.dateFrom, filters.dateTo);
}
