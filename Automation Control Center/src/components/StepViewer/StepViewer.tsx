import type { Step } from '@/types';
import { formatDuration } from '@/utils/format';
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/solid';
import { cn } from '@/utils/cn';

interface StepViewerProps {
  steps: Step[];
}

export function StepViewer({ steps }: StepViewerProps) {
  return (
    <div className="space-y-0 divide-y divide-border rounded-lg border border-border">
      {steps.map((step, i) => {
        const passed = step.status === 'passed';
        const Icon = passed ? CheckCircleIcon : XCircleIcon;
        return (
          <div key={step.id} className="flex items-start gap-4 p-4">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">
              {i + 1}
            </span>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="font-medium">{step.name}</span>
                <div className="flex items-center gap-2">
                  <Icon className={cn('h-5 w-5', passed ? 'text-status-passed' : 'text-status-failed')} />
                  <span className="text-sm text-muted-foreground">{formatDuration(step.durationMs)}</span>
                </div>
              </div>
              {step.errorMessage && (
                <p className="mt-1 text-sm text-status-failed">{step.errorMessage}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
