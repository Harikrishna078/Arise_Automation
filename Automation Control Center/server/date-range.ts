export function toDateInputValue(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function presetToDateRange(preset: string, ref = new Date()): { dateFrom: string; dateTo: string } {
  const dateTo = toDateInputValue(ref);
  if (preset === 'today') return { dateFrom: dateTo, dateTo };
  const from = new Date(ref);
  if (preset === '7d') {
    from.setDate(from.getDate() - 6);
    return { dateFrom: toDateInputValue(from), dateTo };
  }
  if (preset === '30d') {
    from.setDate(from.getDate() - 29);
    return { dateFrom: toDateInputValue(from), dateTo };
  }
  return { dateFrom: '', dateTo: '' };
}

export function resolveQueryDateRange(query: Record<string, string>): { dateFrom: string; dateTo: string } {
  const preset = query.dateRange ?? '';
  const dateFrom = query.dateFrom ?? '';
  const dateTo = query.dateTo ?? '';

  if (dateFrom && dateTo) return { dateFrom, dateTo };
  if (preset && preset !== 'custom') return presetToDateRange(preset);
  return { dateFrom: '', dateTo: '' };
}

export function isRunInDateRange(startedAt: string, dateFrom: string, dateTo: string): boolean {
  if (!dateFrom && !dateTo) return true;
  const runDay = startedAt.slice(0, 10);
  if (dateFrom && runDay < dateFrom) return false;
  if (dateTo && runDay > dateTo) return false;
  return true;
}
