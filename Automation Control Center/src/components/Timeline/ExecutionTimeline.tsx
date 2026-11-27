import type { TimelineEvent } from '@/types';
import { formatTime } from '@/utils/format';
import { StatusBadge } from '@/components/common/StatusBadge';
import { cn } from '@/utils/cn';

interface ExecutionTimelineProps {
  events: TimelineEvent[];
  className?: string;
}

export function ExecutionTimeline({ events, className }: ExecutionTimelineProps) {
  return (
    <div className={cn('space-y-0', className)}>
      {events.map((event, i) => (
        <div key={event.id} className="flex gap-4">
          <div className="flex flex-col items-center">
            <div className="font-mono text-xs text-muted-foreground">{formatTime(event.timestamp)}</div>
            {i < events.length - 1 && <div className="my-1 w-px flex-1 bg-border min-h-[24px]" />}
          </div>
          <div className="pb-6">
            <div className="flex items-center gap-2">
              <span className="font-medium">{event.label}</span>
              {event.status === 'failed' && <StatusBadge status="failed" />}
            </div>
            {i < events.length - 1 && (
              <div className="mt-2 text-muted-foreground">↓</div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
