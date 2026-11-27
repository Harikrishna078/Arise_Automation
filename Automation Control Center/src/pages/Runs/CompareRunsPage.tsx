import { useSearchParams } from 'react-router-dom';
import { useCompareRuns } from '@/hooks/useApi';
import { Breadcrumbs } from '@/components/Breadcrumbs/Breadcrumbs';
import { formatDuration, formatPercent } from '@/utils/format';
import { StatusBadge } from '@/components/common/StatusBadge';

export function CompareRunsPage() {
  const [params] = useSearchParams();
  const runAId = params.get('a') ?? 'run-100';
  const runBId = params.get('b') ?? 'run-101';
  const { data, isLoading } = useCompareRuns(runAId, runBId);

  if (isLoading || !data) {
    return <div className="text-muted-foreground">Loading comparison...</div>;
  }

  const passRateA = data.runA.passCount / (data.runA.passCount + data.runA.failCount + data.runA.skipCount);
  const passRateB = data.runB.passCount / (data.runB.passCount + data.runB.failCount + data.runB.skipCount);

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: 'Runs', href: '/runs' }, { label: 'Compare Runs' }]} />
      <h2 className="text-xl font-bold">Compare Runs</h2>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-lg border border-border bg-card p-5">
          <h3 className="font-semibold">{data.runA.name}</h3>
          <StatusBadge status={data.runA.status} className="mt-2" />
          <p className="mt-4 text-sm">Pass {formatPercent(passRateA * 100)}</p>
          <p className="text-sm">Duration {formatDuration(data.runA.durationMs)}</p>
        </div>

        <div className="flex items-center justify-center text-2xl text-muted-foreground">↓</div>

        <div className="rounded-lg border border-border bg-card p-5">
          <h3 className="font-semibold">{data.runB.name}</h3>
          <StatusBadge status={data.runB.status} className="mt-2" />
          <p className="mt-4 text-sm">Pass {formatPercent(passRateB * 100)}</p>
          <p className="text-sm">Duration {formatDuration(data.runB.durationMs)}</p>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card p-5">
        <h3 className="mb-4 font-semibold">Difference</h3>
        <ul className="space-y-2 text-sm">
          <li className="text-status-failed">{data.newFailures.length} New Failures: {data.newFailures.join(', ') || 'None'}</li>
          <li className="text-status-passed">{data.fixedFailures.length} Fixed: {data.fixedFailures.join(', ') || 'None'}</li>
          <li>Execution {data.durationDeltaMs >= 0 ? '+' : ''}{formatDuration(Math.abs(data.durationDeltaMs))}</li>
          <li>Pass rate delta: {data.passRateDelta.toFixed(1)}%</li>
        </ul>
      </div>
    </div>
  );
}
