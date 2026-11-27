import { Link, useParams } from 'react-router-dom';
import { useRun, useLive } from '@/hooks/useApi';
import { Breadcrumbs } from '@/components/Breadcrumbs/Breadcrumbs';
import { StatusBadge } from '@/components/common/StatusBadge';
import { DurationBadge } from '@/components/common/DurationBadge';
import { ReportHealthCard } from '@/components/Cards/ReportHealthCard';
import { ExecutionTimeline } from '@/components/Timeline/ExecutionTimeline';
import { ParallelExecutionViz } from '@/components/Timeline/ParallelExecutionViz';
import { CheckCircleIcon, XCircleIcon, ArrowPathIcon } from '@heroicons/react/24/solid';
import { formatDuration } from '@/utils/format';
import { cn } from '@/utils/cn';

function LiveRunView({ runId }: { runId: string }) {
  const { data: live } = useLive();
  if (!live || live.runId !== runId) {
    return (
      <div className="rounded-lg border border-border bg-card p-8 text-center text-muted-foreground">
        Waiting for live run data…
      </div>
    );
  }

  const pct = Math.round((live.progress.completed / Math.max(live.progress.total, 1)) * 100);

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-status-running/40 bg-status-running/10 p-6">
        <div className="flex items-center gap-2 text-status-running">
          <ArrowPathIcon className="h-5 w-5 animate-spin" />
          <h3 className="font-semibold">Live execution in progress</h3>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Current scenario: <strong className="text-foreground">{live.currentScenario}</strong>
        </p>
        <div className="mt-4 flex items-center gap-3">
          <div className="h-2 flex-1 max-w-md overflow-hidden rounded-full bg-muted">
            <div className="h-full bg-status-running transition-all" style={{ width: `${pct}%` }} />
          </div>
          <span className="text-sm text-muted-foreground">
            {live.progress.completed} / {live.progress.total} scenarios
          </span>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Full run details appear when the suite finishes. This page refreshes automatically.
        </p>
      </div>
    </div>
  );
}

export function RunDetailPage() {
  const { runId = '' } = useParams();
  const { data: live } = useLive();
  const isLiveRun = live?.runId === runId;
  const { data: run, isLoading, isError } = useRun(runId);

  if (isLoading && !run && !isLiveRun) {
    return <div className="text-muted-foreground">Loading run...</div>;
  }

  if (!run && isLiveRun) {
    return (
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: 'Runs', href: '/runs' }, { label: live?.runName ?? 'Live run' }]} />
        <div>
          <h2 className="text-2xl font-bold">{live?.runName}</h2>
          <StatusBadge status="running" className="mt-2" />
        </div>
        <LiveRunView runId={runId} />
      </div>
    );
  }

  if (!run) {
    return (
      <div className="space-y-2 text-muted-foreground">
        <p>Run not found{isError ? ' — API may be offline' : ''}.</p>
        <Link to="/runs" className="text-sm text-primary hover:underline">Back to Test Runs</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {isLiveRun && (
        <div className="rounded-md border border-status-running/30 bg-status-running/10 px-4 py-2 text-sm text-status-running">
          Run still in progress — partial results below
        </div>
      )}

      <Breadcrumbs items={[{ label: 'Runs', href: '/runs' }, { label: run.name }]} />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">{run.name}</h2>
          <StatusBadge status={run.status} className="mt-2" />
        </div>
        <Link
          to={`/runs/compare?a=run-100&b=${run.id}`}
          className="rounded-md border border-border px-3 py-1.5 text-sm hover:bg-muted"
        >
          Compare with previous
        </Link>
      </div>

      {run.timeline.length > 0 && (
        <div className="rounded-lg border border-border bg-card p-5">
          <h3 className="mb-4 text-sm font-medium text-muted-foreground">Execution Timeline</h3>
          <ExecutionTimeline events={run.timeline} />
        </div>
      )}

      <ParallelExecutionViz
        mode={run.executionMode ?? 'sequential'}
        scenarios={run.scenarios}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ['Environment', run.environment],
          ['Browser', run.browser],
          ['Framework', run.framework],
          ['Language', run.language],
          ['Duration', formatDuration(run.durationMs)],
          ['Pass', String(run.passCount)],
          ['Fail', String(run.failCount)],
          ['Skip', String(run.skipCount)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="font-semibold">{value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-border bg-card p-5">
        <h3 className="mb-4 text-sm font-medium text-muted-foreground">Execution Metadata</h3>
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {Object.entries(run.metadata).map(([key, value]) => (
            <div key={key}>
              <dt className="text-xs capitalize text-muted-foreground">
                {key.replace(/([A-Z])/g, ' $1').trim()}
              </dt>
              <dd className="text-sm font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <ReportHealthCard health={run.health} />

      <div className="rounded-lg border border-border bg-card p-5">
        <h3 className="mb-4 font-semibold">Scenario List</h3>
        <div className="space-y-1">
          {run.scenarios.map((scenario) => {
            const passed = scenario.status === 'passed';
            const Icon = passed ? CheckCircleIcon : XCircleIcon;
            return (
              <Link
                key={scenario.id}
                to={`/runs/${run.id}/scenarios/${scenario.id}`}
                className="flex items-center justify-between rounded-md px-3 py-2 hover:bg-muted"
              >
                <span className="flex items-center gap-2">
                  <Icon className={cn('h-5 w-5', passed ? 'text-status-passed' : 'text-status-failed')} />
                  {scenario.name}
                </span>
                <DurationBadge ms={scenario.durationMs} />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
