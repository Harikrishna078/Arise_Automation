import { Fragment } from 'react';
import type { HeatmapCell } from '@/types';
import { cn } from '@/utils/cn';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface ExecutionHeatmapProps {
  data: HeatmapCell[];
  className?: string;
}

export function ExecutionHeatmap({ data, className }: ExecutionHeatmapProps) {
  const max = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className={cn('rounded-lg border border-border bg-card p-5', className)}>
      <h3 className="mb-4 text-sm font-medium text-muted-foreground">Execution Heatmap (Day × Hour)</h3>
      <div className="overflow-x-auto">
        <div className="inline-grid gap-0.5" style={{ gridTemplateColumns: '32px repeat(24, minmax(12px, 1fr))' }}>
          <div />
          {Array.from({ length: 24 }, (_, h) => (
            <div key={`h-${h}`} className="text-center text-[9px] text-muted-foreground">{h}</div>
          ))}
          {DAYS.map((day, di) => (
            <Fragment key={day}>
              <div className="pr-1 text-right text-[10px] text-muted-foreground">{day}</div>
              {Array.from({ length: 24 }, (_, hour) => {
                const found = data.find((d) => d.day === di && d.hour === hour);
                const count = found?.count ?? 0;
                const failed = found?.failed ?? 0;
                const intensity = count / max;
                return (
                  <div
                    key={`${di}-${hour}`}
                    title={`${day} ${hour}:00 — ${count} runs, ${failed} failed`}
                    className={cn(
                      'h-4 min-w-3 rounded-sm border border-border/50',
                      count === 0 && 'bg-muted',
                      count > 0 && failed > 0 && 'bg-status-failed/80',
                      count > 0 && failed === 0 && 'bg-status-passed',
                    )}
                    style={count > 0 && failed === 0 ? { opacity: 0.3 + intensity * 0.7 } : undefined}
                  />
                );
              })}
            </Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}
