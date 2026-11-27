import { useState } from 'react';
import { useExecutionTree, useArtifacts } from '@/hooks/useApi';
import { ExecutionTree } from '@/components/Explorer/ExecutionTree';
import { ArtifactExplorer } from '@/components/Explorer/ArtifactExplorer';
import { ArtifactPreview } from '@/components/Explorer/ArtifactPreview';
import type { ArtifactFile } from '@/types';

export function ExplorerPage() {
  const { data: tree, isLoading: treeLoading } = useExecutionTree();
  const { data: artifacts = [], isLoading: artLoading } = useArtifacts();
  const [selected, setSelected] = useState<ArtifactFile | null>(null);

  if (treeLoading || artLoading || !tree) {
    return <div className="text-muted-foreground">Loading explorer...</div>;
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Explorer</h2>
      <div className="grid gap-6 lg:grid-cols-3">
        <ExecutionTree node={tree} />
        <ArtifactExplorer artifacts={artifacts} onSelect={setSelected} />
        <ArtifactPreview file={selected} />
      </div>
    </div>
  );
}
