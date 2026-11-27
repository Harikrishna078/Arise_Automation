import type { ReportHealth } from '@/types';
import { formatDuration, formatPercent } from '@/utils/format';
import { cn } from '@/utils/cn';

interface ReportHealthCardProps {
  health: ReportHealth;
  className?: string;
}

export function ReportHealthCard({ health, className }: ReportHealthCardProps) {
  const items = [
    { label: 'Pass Rate', value: formatPercent(health.passRate) },
    { label: 'Flaky', value: formatPercent(health.flakyRate) },
    { label: 'Avg Duration', value: formatDuration(health.avgDurationMs) },
    { label: 'Environment', value: health.environmentStatus },
    { label: 'Artifacts', value: health.artifactsComplete ? 'Complete' : 'Incomplete' },
  ];

  return (
    <div className={cn('rounded-lg border border-border bg-card p-5', className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-muted-foreground">Execution Health</h3>
        <span className="text-2xl font-bold text-status-passed">{health.overallScore}/100</span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {items.map((item) => (
          <div key={item.label}>
            <p className="text-xs text-muted-foreground">{item.label}</p>
            <p className="text-sm font-semibold capitalize">{item.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
