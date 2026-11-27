import { useEffect, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/utils/cn';
import {
  type DateRangePreset,
  type DateRangeValue,
  presetToDateRange,
  resolveDateRange,
} from '@/utils/date-range';

const PRESETS: { value: DateRangePreset; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: 'custom', label: 'Custom' },
];

interface DateRangePickerProps {
  value: DateRangeValue;
  onChange: (value: DateRangeValue) => void;
  disabled?: boolean;
  className?: string;
  idPrefix?: string;
}

export function DateRangePicker({
  value,
  onChange,
  disabled,
  className,
  idPrefix = 'date-range',
}: DateRangePickerProps) {
  const [local, setLocal] = useState<DateRangeValue>(() => resolveDateRange(value.preset, value.dateFrom, value.dateTo));

  useEffect(() => {
    setLocal(resolveDateRange(value.preset, value.dateFrom, value.dateTo));
  }, [value.preset, value.dateFrom, value.dateTo]);

  const applyPreset = (preset: DateRangePreset) => {
    const next =
      preset === 'custom'
        ? { preset, dateFrom: local.dateFrom || value.dateFrom, dateTo: local.dateTo || value.dateTo }
        : { preset, ...presetToDateRange(preset) };
    setLocal(next);
    onChange(next);
  };

  const applyCustomDate = (field: 'dateFrom' | 'dateTo', raw: string) => {
    const next: DateRangeValue = {
      preset: 'custom',
      dateFrom: field === 'dateFrom' ? raw : local.dateFrom,
      dateTo: field === 'dateTo' ? raw : local.dateTo,
    };
    setLocal(next);
    if (next.dateFrom && next.dateTo && next.dateFrom <= next.dateTo) {
      onChange(next);
    }
  };

  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Date range presets">
        {PRESETS.map((p) => (
          <button
            key={p.value}
            type="button"
            disabled={disabled}
            onClick={() => applyPreset(p.value)}
            className={cn(
              'rounded-md border px-3 py-1.5 text-xs font-medium transition-colors',
              local.preset === p.value
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground',
              disabled && 'cursor-not-allowed opacity-50',
            )}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-from`} className="text-xs text-muted-foreground">
            From
          </Label>
          <Input
            id={`${idPrefix}-from`}
            type="date"
            value={local.dateFrom}
            max={local.dateTo || undefined}
            disabled={disabled}
            onChange={(e) => applyCustomDate('dateFrom', e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-to`} className="text-xs text-muted-foreground">
            To
          </Label>
          <Input
            id={`${idPrefix}-to`}
            type="date"
            value={local.dateTo}
            min={local.dateFrom || undefined}
            disabled={disabled}
            onChange={(e) => applyCustomDate('dateTo', e.target.value)}
          />
        </div>
      </div>

      {local.dateFrom && local.dateTo && local.dateFrom > local.dateTo && (
        <p className="text-xs text-status-failed">Start date must be on or before end date.</p>
      )}
    </div>
  );
}
