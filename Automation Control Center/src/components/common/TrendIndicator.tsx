import { ArrowDownIcon, ArrowUpIcon } from '@heroicons/react/24/solid';
import { cn } from '@/utils/cn';

interface TrendIndicatorProps {
  value: number;
  suffix?: string;
  className?: string;
}

export function TrendIndicator({ value, suffix = '%', className }: TrendIndicatorProps) {
  const isUp = value >= 0;
  const Icon = isUp ? ArrowUpIcon : ArrowDownIcon;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 text-xs font-medium',
        isUp ? 'text-status-passed' : 'text-status-failed',
        className,
      )}
    >
      <Icon className="h-3 w-3" />
      {Math.abs(value).toFixed(1)}
      {suffix}
    </span>
  );
}
