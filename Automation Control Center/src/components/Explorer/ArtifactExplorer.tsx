import type { ArtifactFile } from '@/types';
import { useState } from 'react';
import {
  ChevronRightIcon,
  ChevronDownIcon,
  FolderIcon,
  DocumentIcon,
} from '@heroicons/react/24/outline';
import { cn } from '@/utils/cn';

interface ArtifactExplorerProps {
  artifacts: ArtifactFile[];
  onSelect?: (file: ArtifactFile) => void;
  className?: string;
}

export function ArtifactExplorer({ artifacts, onSelect, className }: ArtifactExplorerProps) {
  const folders = [...new Set(artifacts.map((a) => a.folder))];
  const [expanded, setExpanded] = useState<Record<string, boolean>>(
    Object.fromEntries(folders.map((f) => [f, true])),
  );
  const [selected, setSelected] = useState<string | null>(null);

  const toggle = (folder: string) =>
    setExpanded((e) => ({ ...e, [folder]: !e[folder] }));

  const select = (file: ArtifactFile) => {
    setSelected(file.id);
    onSelect?.(file);
  };

  return (
    <div className={cn('rounded-lg border border-border bg-card p-2 font-mono text-sm', className)}>
      <p className="px-2 py-1 text-xs font-semibold uppercase text-muted-foreground">Artifacts</p>
      {folders.map((folder) => (
        <div key={folder}>
          <button
            type="button"
            onClick={() => toggle(folder)}
            className="flex w-full items-center gap-1 rounded px-2 py-1 hover:bg-muted"
          >
            {expanded[folder] ? (
              <ChevronDownIcon className="h-4 w-4" />
            ) : (
              <ChevronRightIcon className="h-4 w-4" />
            )}
            <FolderIcon className="h-4 w-4 text-status-running" />
            {folder}
          </button>
          {expanded[folder] &&
            artifacts
              .filter((a) => a.folder === folder)
              .map((file) => (
                <button
                  key={file.id}
                  type="button"
                  onClick={() => select(file)}
                  className={cn(
                    'flex w-full items-center gap-2 py-1 pl-8 pr-2 hover:bg-muted',
                    selected === file.id && 'bg-primary/10 text-primary',
                  )}
                >
                  <DocumentIcon className="h-4 w-4" />
                  {file.name}
                </button>
              ))}
        </div>
      ))}
    </div>
  );
}
