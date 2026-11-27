import { useFilterStore } from '@/stores/filter.store';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { cn } from '@/utils/cn';
import { dateRangeFromFilters, formatDateRangeLabel } from '@/utils/date-range';

export function FilterChips({ className }: { className?: string }) {
  const { filters, setFilter, clearFilters } = useFilterStore();
  const dateLabel = formatDateRangeLabel(dateRangeFromFilters(filters));
  const active = Object.entries(filters).filter(
    ([k, v]) => !['dateRange', 'dateFrom', 'dateTo', 'search'].includes(k) && v !== '',
  );

  if (active.length === 0 && !dateLabel) return null;

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      {dateLabel && (
        <button
          type="button"
          onClick={() => {
            setFilter('dateRange', '7d');
            setFilter('dateFrom', '');
            setFilter('dateTo', '');
          }}
          className="inline-flex items-center gap-1 rounded-full border border-border bg-muted px-2.5 py-1 text-xs text-foreground hover:bg-accent"
        >
          <span className="text-muted-foreground">dates:</span> {dateLabel}
          <XMarkIcon className="h-3 w-3" />
        </button>
      )}      {active.map(([key, value]) => (
        <button
          key={key}
          type="button"
          onClick={() => setFilter(key as keyof typeof filters, '')}
          className="inline-flex items-center gap-1 rounded-full border border-border bg-muted px-2.5 py-1 text-xs text-foreground hover:bg-accent"
        >
          <span className="text-muted-foreground">{key}:</span> {value}
          <XMarkIcon className="h-3 w-3" />
        </button>
      ))}
      <button
        type="button"
        onClick={clearFilters}
        className="text-xs text-primary hover:underline"
      >
        Clear all
      </button>
    </div>
  );
}

export function ActiveFiltersBar() {
  return (
    <div className="border-b border-border bg-card/50 px-4 py-2">
      <FilterChips />
    </div>
  );
}
