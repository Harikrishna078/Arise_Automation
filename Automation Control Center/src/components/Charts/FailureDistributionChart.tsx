import type { FailureCategory } from '@/types';
import { FAILURE_CATEGORY_LABELS } from '@/utils/constants';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const COLORS = ['#ef4444', '#f97316', '#eab308', '#3b82f6', '#8b5cf6', '#6b7280'];

interface FailureDistributionChartProps {
  data: { category: FailureCategory; count: number; percent: number }[];
}

export function FailureDistributionChart({ data }: FailureDistributionChartProps) {
  const chartData = data.map((d) => ({
    name: FAILURE_CATEGORY_LABELS[d.category],
    percent: d.percent,
    count: d.count,
  }));

  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <h3 className="mb-4 text-sm font-medium text-muted-foreground">Failure Distribution</h3>
      <div className="space-y-3">
        {chartData.map((item, i) => (
          <div key={item.name}>
            <div className="mb-1 flex justify-between text-sm">
              <span>{item.name}</span>
              <span className="text-muted-foreground">{item.percent}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full"
                style={{ width: `${item.percent}%`, backgroundColor: COLORS[i % COLORS.length] }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} layout="vertical">
            <XAxis type="number" hide />
            <YAxis type="category" dataKey="name" width={80} tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey="percent" radius={4}>
              {chartData.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
