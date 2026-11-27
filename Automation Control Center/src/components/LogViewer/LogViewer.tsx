import type { LogLine } from '@/types';
import { useMemo, useState } from 'react';
import Editor from '@monaco-editor/react';
import { cn } from '@/utils/cn';

interface LogViewerProps {
  logs: LogLine[];
  className?: string;
}

const LEVEL_COLORS: Record<LogLine['level'], string> = {
  INFO: 'text-status-running',
  WARN: 'text-warning',
  ERROR: 'text-status-failed',
  DEBUG: 'text-muted-foreground',
};

export function LogViewer({ logs, className }: LogViewerProps) {
  const [filter, setFilter] = useState<LogLine['level'] | 'ALL'>('ALL');
  const filtered = filter === 'ALL' ? logs : logs.filter((l) => l.level === filter);

  const content = useMemo(
    () => filtered.map((l) => `${l.timestamp}  ${l.level.padEnd(5)} ${l.message}`).join('\n'),
    [filtered],
  );

  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex gap-2">
        {(['ALL', 'INFO', 'WARN', 'ERROR', 'DEBUG'] as const).map((level) => (
          <button
            key={level}
            type="button"
            onClick={() => setFilter(level)}
            className={cn(
              'rounded-md border px-2 py-1 text-xs',
              filter === level ? 'border-primary bg-primary/10' : 'border-border',
              level !== 'ALL' && LEVEL_COLORS[level],
            )}
          >
            {level}
          </button>
        ))}
      </div>
      <div className="h-64 overflow-hidden rounded-lg border border-border">
        <Editor
          height="100%"
          defaultLanguage="log"
          value={content}
          theme="vs-dark"
          options={{
            readOnly: true,
            minimap: { enabled: false },
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            fontSize: 12,
            fontFamily: 'Consolas, monospace',
          }}
        />
      </div>
    </div>
  );
}
