import { useDataSourceStore } from '@/stores/data-source.store';
import { cn } from '@/utils/cn';

export function DataSourceBadge() {
  const { mode, runCount } = useDataSourceStore();

  const config = {
    live: { label: `Live · ${runCount} runs`, className: 'bg-status-passed/15 text-status-passed border-status-passed/30' },
    mock: { label: 'Sample data', className: 'bg-warning/15 text-warning border-warning/30' },
    offline: { label: 'API offline', className: 'bg-status-failed/15 text-status-failed border-status-failed/30' },
  }[mode];

  return (
    <span
      className={cn(
        'hidden rounded-md border px-2 py-0.5 text-xs font-medium sm:inline',
        config.className,
      )}
      title={
        mode === 'live'
          ? 'Showing real test runs from reports/dashboard/'
          : mode === 'mock'
            ? 'Set VITE_USE_MOCK=false and run npm run dev'
            : 'Start API with npm run dev (includes server)'
      }
    >
      {config.label}
    </span>
  );
}
