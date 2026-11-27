import { useFilterStore } from '@/stores/filter.store';
import { FILTER_OPTIONS } from '@/utils/filters';
import { DateRangePicker } from '@/components/Filters/DateRangePicker';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import type { GlobalFilters } from '@/types';
import { cn } from '@/utils/cn';
import { dateRangeFromFilters } from '@/utils/date-range';

interface FilterBarProps {
  className?: string;
  showExtended?: boolean;
}

export function FilterBar({ className, showExtended = false }: FilterBarProps) {
  const { filters, setFilter, clearFilters } = useFilterStore();

  const field = <K extends keyof GlobalFilters>(key: K, label: string, options?: readonly string[]) => (
    <div key={key} className="min-w-[140px] flex-1">
      <Label htmlFor={key} className="mb-1 block text-xs text-muted-foreground">
        {label}
      </Label>
      {options ? (
        <Select
          id={key}
          value={filters[key]}
          onChange={(e) => setFilter(key, e.target.value as GlobalFilters[K])}
        >
          {options.map((opt) => (
            <option key={opt || 'all'} value={opt}>
              {opt || `All ${label}`}
            </option>
          ))}
        </Select>
      ) : (
        <Input
          id={key}
          value={filters[key]}
          onChange={(e) => setFilter(key, e.target.value as GlobalFilters[K])}
          placeholder={`Filter by ${label.toLowerCase()}`}
        />
      )}
    </div>
  );

  const dateValue = dateRangeFromFilters(filters);

  return (
    <div className={cn('space-y-3', className)}>
      <div className="rounded-lg border border-border bg-card/40 p-3">
        <Label className="mb-2 block text-xs text-muted-foreground">Date range</Label>
        <DateRangePicker
          idPrefix="filter-date"
          value={dateValue}
          onChange={(next) => {
            setFilter('dateRange', next.preset);
            setFilter('dateFrom', next.dateFrom);
            setFilter('dateTo', next.dateTo);
          }}
        />
      </div>

      <div className="flex flex-wrap items-end gap-3">
        {field('browser', 'Browser', FILTER_OPTIONS.browser)}
        {field('framework', 'Framework', FILTER_OPTIONS.framework)}
        {field('language', 'Language', FILTER_OPTIONS.language)}
        {field('status', 'Status', FILTER_OPTIONS.status)}
        {field('environment', 'Environment', FILTER_OPTIONS.environment)}
        {showExtended && (
          <>
            {field('tags', 'Tags')}
            {field('module', 'Module')}
            {field('feature', 'Feature')}
            {field('runId', 'Run ID')}
          </>
        )}
        <Button type="button" variant="outline" size="sm" onClick={clearFilters} className="mb-0.5">
          Clear
        </Button>
      </div>
    </div>
  );
}
