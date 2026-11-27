import { formatDuration } from '@/utils/format';
import { cn } from '@/utils/cn';

interface DurationBadgeProps {
  ms: number | null | undefined;
  className?: string;
  warnThresholdMs?: number;
}

export function DurationBadge({ ms, className, warnThresholdMs = 600000 }: DurationBadgeProps) {
  const isSlow = (ms ?? 0) > warnThresholdMs;
  return (
    <span
      className={cn(
        'inline-flex rounded-md bg-muted px-2 py-0.5 text-xs font-mono text-muted-foreground',
        isSlow && 'text-warning',
        className,
      )}
    >
      {formatDuration(ms)}
    </span>
  );
}
