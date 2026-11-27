import { Link } from 'react-router-dom';
import { useLive } from '@/hooks/useApi';
import { ArrowPathIcon } from '@heroicons/react/24/solid';

export function LiveMonitorBanner() {
  const { data: live } = useLive();

  if (!live) return null;

  const pct = Math.round((live.progress.completed / live.progress.total) * 100);

  return (
    <div className="border-b border-status-running/30 bg-status-running/10 px-4 py-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <div className="flex items-center gap-2">
          <ArrowPathIcon className="h-4 w-4 animate-spin text-status-running" />
          <span className="font-medium text-status-running">Live Execution</span>
          <span className="text-muted-foreground">{live.runName}</span>
          <span>— {live.currentScenario}</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="h-2 w-32 overflow-hidden rounded-full bg-muted">
            <div className="h-full bg-status-running transition-all" style={{ width: `${pct}%` }} />
          </div>
          <span className="text-xs text-muted-foreground">{live.progress.completed}/{live.progress.total}</span>
          <Link to={`/runs/${live.runId}`} className="text-xs text-primary hover:underline">View run</Link>
        </div>
      </div>
    </div>
  );
}
