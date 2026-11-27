import type { TestStatus } from '@/types';
import { STATUS_BG, STATUS_LABELS } from '@/utils/constants';
import { cn } from '@/utils/cn';
import {
  ArrowPathIcon,
  CheckCircleIcon,
  MinusCircleIcon,
  XCircleIcon,
} from '@heroicons/react/24/solid';

const icons: Record<TestStatus, typeof CheckCircleIcon> = {
  passed: CheckCircleIcon,
  failed: XCircleIcon,
  skipped: MinusCircleIcon,
  running: ArrowPathIcon,
  pending: MinusCircleIcon,
  mixed: MinusCircleIcon,
};

interface StatusBadgeProps {
  status: TestStatus;
  className?: string;
  showLabel?: boolean;
}

export function StatusBadge({ status, className, showLabel = true }: StatusBadgeProps) {
  const Icon = icons[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium',
        STATUS_BG[status],
        className,
      )}
    >
      <Icon className={cn('h-3.5 w-3.5', status === 'running' && 'animate-spin')} />
      {showLabel && STATUS_LABELS[status]}
    </span>
  );
}
