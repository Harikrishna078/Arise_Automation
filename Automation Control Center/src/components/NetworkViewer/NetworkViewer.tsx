import type { NetworkRequest } from '@/types';
import { useState } from 'react';
import { cn } from '@/utils/cn';

interface NetworkViewerProps {
  requests: NetworkRequest[];
}

function statusColor(status: number) {
  if (status >= 500) return 'text-status-failed';
  if (status >= 400) return 'text-warning';
  return 'text-status-passed';
}

export function NetworkViewer({ requests }: NetworkViewerProps) {
  const [expanded, setExpanded] = useState<string | null>(null);

  if (!requests.length) {
    return (
      <p className="rounded-lg border border-border bg-muted/30 p-6 text-center text-sm text-muted-foreground">
        No network requests recorded.
      </p>
    );
  }

  return (
    <div className="divide-y divide-border rounded-lg border border-border">
      {requests.map((req) => (
        <div key={req.id}>
          <button
            type="button"
            onClick={() => setExpanded(expanded === req.id ? null : req.id)}
            className="flex w-full items-center gap-4 px-4 py-3 text-left hover:bg-muted/30"
          >
            <span className="w-12 font-mono text-xs font-bold text-primary">{req.method}</span>
            <span className="flex-1 truncate font-mono text-sm">{req.url}</span>
            <span className={cn('font-mono text-sm font-semibold', statusColor(req.status))}>
              {req.status}
            </span>
            <span className="text-xs text-muted-foreground">{req.durationMs}ms</span>
          </button>
          {expanded === req.id && (
            <div className="border-t border-border bg-muted/20 px-4 py-3 font-mono text-xs">
              <pre>{JSON.stringify(req, null, 2)}</pre>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
