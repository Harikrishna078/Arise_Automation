import { Link, useLocation } from 'react-router-dom';
import { useDashboard } from '@/hooks/useApi';
import { KpiCard } from '@/components/Cards/KpiCard';
import { ReportHealthCard } from '@/components/Cards/ReportHealthCard';
import { ExecutionTrendChart } from '@/components/Charts/ExecutionTrendChart';
import { FailureDistributionChart } from '@/components/Charts/FailureDistributionChart';
import { FilterBar } from '@/components/Filters/FilterBar';
import { StatusBadge } from '@/components/common/StatusBadge';
import { DurationBadge } from '@/components/common/DurationBadge';
import { formatPercent } from '@/utils/format';

export function DashboardPage() {
  const { data, isLoading } = useDashboard();
  const location = useLocation();
  const forbidden = (location.state as { forbidden?: string } | null)?.forbidden;

  if (isLoading || !data) {
    return <div className="text-muted-foreground">Loading dashboard...</div>;
  }

  return (
    <div className="space-y-6">
      {forbidden && (
        <div className="rounded-md border border-warning/40 bg-warning/10 px-4 py-2 text-sm text-warning">
          Access denied to <code className="text-xs">{forbidden}</code> — your role does not have permission.
        </div>
      )}
      <div>
        <h2 className="text-xl font-bold">Today&apos;s Execution</h2>
        <p className="text-sm text-muted-foreground">Overview of test execution metrics</p>
      </div>

      <FilterBar />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        <KpiCard label="Total Runs" value={data.totalRuns} index={0} />
        <KpiCard label="Passed" value={data.passed} accent="passed" trend={2.1} index={1} />
        <KpiCard label="Failed" value={data.failed} accent="failed" trend={-1.2} index={2} />
        <KpiCard label="Skipped" value={data.skipped} accent="skipped" index={3} />
        <KpiCard label="Success Rate" value={formatPercent(data.successRate)} accent="passed" index={4} />
      </div>

      <ReportHealthCard health={data.health} />

      <ExecutionTrendChart data={data.trend} />

      <div className="grid gap-6 lg:grid-cols-2">
        <FailureDistributionChart data={data.failureDistribution} />

        <div className="rounded-lg border border-border bg-card p-5">
          <h3 className="mb-4 text-sm font-medium text-muted-foreground">Recent Runs</h3>
          <div className="divide-y divide-border">
            {data.recentRuns.map((run) => (
              <Link
                key={run.id}
                to={`/runs/${run.id}`}
                className="flex flex-wrap items-center justify-between gap-2 py-4 first:pt-0 last:pb-0 hover:bg-muted/20 -mx-2 px-2 rounded"
              >
                <span className="font-medium">{run.name}</span>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={run.status} />
                  <span className="rounded-md bg-muted px-2 py-0.5 text-xs">{run.browser}</span>
                  <span className="rounded-md bg-muted px-2 py-0.5 text-xs">{run.environment}</span>
                  <DurationBadge ms={run.durationMs} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
