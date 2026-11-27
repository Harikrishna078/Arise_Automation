import { useArtifacts } from '@/hooks/useApi';
import { ArtifactStatus } from '@/components/common/ArtifactStatus';
import { ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import type { ArtifactAvailability } from '@/types';

function toStatus(artifacts: { type: string }[]): ArtifactAvailability {
  const has = (t: string) => (artifacts.some((a) => a.type === t) ? 'available' : 'missing') as 'available' | 'missing';
  return {
    video: has('video'),
    screenshot: has('screenshot'),
    trace: has('trace'),
    har: has('har'),
    logs: has('log'),
  };
}

export function DownloadsPage() {
  const { data: artifacts = [], isLoading } = useArtifacts();

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Downloads</h2>
      {isLoading ? (
        <p className="text-muted-foreground">Loading artifacts...</p>
      ) : (
        <>
          <ArtifactStatus artifacts={toStatus(artifacts)} />
          <ul className="divide-y divide-border rounded-lg border border-border">
            {artifacts.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <div>
                  <p className="font-medium text-sm">{a.name}</p>
                  <p className="text-xs text-muted-foreground">{a.folder}</p>
                </div>
                {a.url ? (
                  <a
                    href={a.url}
                    download={a.name}
                    className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-xs hover:bg-muted"
                  >
                    <ArrowDownTrayIcon className="h-3.5 w-3.5" />
                    Download
                  </a>
                ) : (
                  <span className="text-xs text-muted-foreground">Unavailable</span>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
