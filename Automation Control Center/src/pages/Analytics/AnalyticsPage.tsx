import { useState, useMemo } from 'react';
import { ExecutionHeatmap } from '@/components/Charts/ExecutionHeatmap';
import { useAnalytics } from '@/hooks/useApi';
import { ExecutionTrendChart } from '@/components/Charts/ExecutionTrendChart';
import { FailureDistributionChart } from '@/components/Charts/FailureDistributionChart';
import { FilterBar } from '@/components/Filters/FilterBar';
import { FilterChips } from '@/components/Filters/FilterChips';
import { FAILURE_CATEGORY_LABELS } from '@/utils/constants';
import { formatDuration } from '@/utils/format';
import { Button } from '@/components/ui/button';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  Legend,
} from 'recharts';

const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6'];

type Period = 'daily' | 'weekly' | 'monthly';

function aggregateByPeriod<T extends { date: string }>(data: T[], period: Period): T[] {
  if (period === 'daily') return data;
  return data.map((d, i) => ({
    ...d,
    date: period === 'weekly' ? `W${Math.floor(i / 2) + 1}` : `M${Math.floor(i / 3) + 1}`,
  }));
}

export function AnalyticsPage() {
  const { data, isLoading } = useAnalytics();
  const [period, setPeriod] = useState<Period>('daily');

  const failureDist = useMemo(() => {
    if (!data) return [];
    const grouped = data.failureCategories.reduce(
      (acc, item) => {
        const existing = acc.find((a) => a.category === item.category);
        if (existing) existing.count += item.count;
        else acc.push({ category: item.category, count: item.count, percent: 0 });
        return acc;
      },
      [] as { category: typeof data.failureCategories[0]['category']; count: number; percent: number }[],
    );
    const total = grouped.reduce((s, d) => s + d.count, 0);
    grouped.forEach((d) => { d.percent = total ? Math.round((d.count / total) * 100) : 0; });
    return grouped;
  }, [data]);

  if (isLoading || !data) {
    return <div className="text-muted-foreground">Loading analytics...</div>;
  }

  const trendData = aggregateByPeriod(
    data.executionTrend.map((t) => ({ date: t.date, passed: t.passed, failed: t.failed, skipped: 0 })),
    period,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-bold">Analytics</h2>
        <div className="flex gap-1 rounded-md border border-border p-1">
          {(['daily', 'weekly', 'monthly'] as Period[]).map((p) => (
            <Button
              key={p}
              type="button"
              size="sm"
              variant={period === p ? 'default' : 'ghost'}
              onClick={() => setPeriod(p)}
              className="capitalize"
            >
              {p}
            </Button>
          ))}
        </div>
      </div>

      <FilterBar showExtended />
      <FilterChips />

      <ExecutionTrendChart data={trendData} />
      <FailureDistributionChart data={failureDist} />

      {data.heatmap && data.heatmap.length > 0 && <ExecutionHeatmap data={data.heatmap} />}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-border bg-card p-5">
          <h3 className="mb-4 text-sm font-medium text-muted-foreground">Pass Rate Trend</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.passRate}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="rate" stroke="hsl(var(--status-passed))" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-5">
          <h3 className="mb-4 text-sm font-medium text-muted-foreground">Failure Trend</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.failureTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="hsl(var(--status-failed))" radius={4} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card p-5">
        <h3 className="mb-4 text-sm font-medium text-muted-foreground">Average Execution Duration</h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.executionTime}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={(v) => formatDuration(v)} tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v) => (typeof v === 'number' ? formatDuration(v) : String(v))} />
              <Line type="monotone" dataKey="avgMs" stroke="hsl(var(--primary))" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-border bg-card p-5">
          <h3 className="mb-4 text-sm font-medium text-muted-foreground">Browser Usage</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.browserUsage} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label>
                  {data.browserUsage.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-5">
          <h3 className="mb-4 text-sm font-medium text-muted-foreground">Environment Usage</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.environmentUsage} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label>
                  {data.environmentUsage.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-border bg-card p-5">
          <h3 className="mb-4 text-sm font-medium text-muted-foreground">Top Failed Modules</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.topFailedModules} layout="vertical">
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" width={80} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="hsl(var(--status-failed))" radius={4} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-5">
          <h3 className="mb-4 text-sm font-medium text-muted-foreground">Top Failed Scenarios</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.topFailedScenarios} layout="vertical">
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="hsl(var(--status-failed))" radius={4} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card p-5">
        <h3 className="mb-4 text-sm font-medium text-muted-foreground">Failure Categories (Flaky vs Consistent)</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-muted-foreground">
              <th className="pb-2">Category</th>
              <th className="pb-2">Stability</th>
              <th className="pb-2">Count</th>
            </tr>
          </thead>
          <tbody>
            {data.failureCategories.map((fc, i) => (
              <tr key={i} className="border-t border-border">
                <td className="py-2">{FAILURE_CATEGORY_LABELS[fc.category]}</td>
                <td className="py-2 capitalize">{fc.stability}</td>
                <td className="py-2">{fc.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
