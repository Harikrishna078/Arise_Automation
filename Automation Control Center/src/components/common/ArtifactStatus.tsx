import type { ArtifactAvailability } from '@/types';
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/solid';
import { cn } from '@/utils/cn';

const LABELS: Record<keyof ArtifactAvailability, string> = {
  video: 'Video',
  screenshot: 'Screenshot',
  trace: 'Trace',
  har: 'HAR',
  logs: 'Logs',
};

interface ArtifactStatusProps {
  artifacts: ArtifactAvailability;
  className?: string;
}

export function ArtifactStatus({ artifacts, className }: ArtifactStatusProps) {
  return (
    <div className={cn('grid grid-cols-2 gap-2 sm:grid-cols-3', className)}>
      {(Object.keys(artifacts) as (keyof ArtifactAvailability)[]).map((key) => {
        const available = artifacts[key] === 'available';
        const Icon = available ? CheckCircleIcon : XCircleIcon;
        return (
          <div
            key={key}
            className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2"
          >
            <span className="text-sm text-muted-foreground">{LABELS[key]}</span>
            <span className={cn('flex items-center gap-1 text-xs', available ? 'text-status-passed' : 'text-status-failed')}>
              <Icon className="h-4 w-4" />
              {available ? 'Available' : 'Missing'}
            </span>
          </div>
        );
      })}
    </div>
  );
}
