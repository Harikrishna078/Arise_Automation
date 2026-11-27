import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface ExecutionTrendChartProps {
  data: { date: string; passed: number; failed: number; skipped: number }[];
}

export function ExecutionTrendChart({ data }: ExecutionTrendChartProps) {
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <h3 className="mb-4 text-sm font-medium text-muted-foreground">Execution Trend</h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
            <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
            <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }} />
            <Legend />
            <Line type="monotone" dataKey="passed" stroke="hsl(var(--status-passed))" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="failed" stroke="hsl(var(--status-failed))" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="skipped" stroke="hsl(var(--status-skipped))" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
