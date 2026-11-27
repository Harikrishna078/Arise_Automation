import { Link } from 'react-router-dom';
import { useScenarios } from '@/hooks/useApi';
import { StatusBadge } from '@/components/common/StatusBadge';

export function ScenariosListPage() {
  const { data: scenarios = [], isLoading } = useScenarios();

  if (isLoading) return <div className="text-muted-foreground">Loading scenarios...</div>;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Scenarios</h2>
      <div className="divide-y divide-border rounded-lg border border-border">
        {scenarios.map((s) => (
          <Link
            key={s.id}
            to={`/runs/${s.runId}/scenarios/${s.id}`}
            className="flex items-center justify-between px-4 py-3 hover:bg-muted/30"
          >
            <div>
              <p className="font-medium">{s.name}</p>
              <p className="text-xs text-muted-foreground">{s.feature}</p>
            </div>
            <StatusBadge status={s.status} />
          </Link>
        ))}
      </div>
    </div>
  );
}
