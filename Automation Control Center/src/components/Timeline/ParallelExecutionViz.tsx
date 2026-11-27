interface ParallelExecutionVizProps {
  mode: 'sequential' | 'parallel';
  scenarios: Array<{ name: string; status: string; durationMs: number }>;
}

export function ParallelExecutionViz({ mode, scenarios }: ParallelExecutionVizProps) {
  if (mode === 'sequential') {
    return (
      <div className="rounded-lg border border-border bg-card p-5">
        <h3 className="mb-3 text-sm font-medium text-muted-foreground">Sequential Execution</h3>
        <div className="flex flex-col gap-1">
          {scenarios.map((s, i) => (
            <div key={s.name} className="flex items-center gap-2">
              <span className="w-6 text-xs text-muted-foreground">{i + 1}</span>
              <div
                className="h-6 rounded bg-primary/60 text-xs leading-6 text-primary-foreground px-2 truncate"
                style={{ width: `${Math.min(100, 20 + s.durationMs / 1000)}%` }}
              >
                {s.name}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <h3 className="mb-3 text-sm font-medium text-muted-foreground">Parallel Execution</h3>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {scenarios.map((s) => (
          <div
            key={s.name}
            className={`rounded-md border px-3 py-2 text-xs ${
              s.status === 'failed' ? 'border-status-failed/50 bg-status-failed/10' : 'border-status-passed/50 bg-status-passed/10'
            }`}
          >
            {s.name}
          </div>
        ))}
      </div>
    </div>
  );
}
