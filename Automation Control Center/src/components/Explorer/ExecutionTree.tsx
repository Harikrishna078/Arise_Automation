import type { ExecutionNode } from '@/types';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRightIcon, ChevronDownIcon } from '@heroicons/react/24/outline';
import { StatusBadge } from '@/components/common/StatusBadge';
import { cn } from '@/utils/cn';

interface ExecutionTreeProps {
  node: ExecutionNode;
  className?: string;
}

function TreeNode({ node, depth = 0 }: { node: ExecutionNode; depth?: number }) {
  const [open, setOpen] = useState(depth < 2);
  const hasChildren = node.children && node.children.length > 0;

  const content = (
    <div
      className={cn('flex items-center gap-1 rounded px-2 py-1 hover:bg-muted', node.href && 'cursor-pointer')}
      style={{ paddingLeft: depth * 16 + 8 }}
    >
      {hasChildren ? (
        <button type="button" onClick={() => setOpen(!open)} className="p-0.5">
          {open ? <ChevronDownIcon className="h-3.5 w-3.5" /> : <ChevronRightIcon className="h-3.5 w-3.5" />}
        </button>
      ) : (
        <span className="w-4" />
      )}
      <span className="text-xs uppercase text-muted-foreground">{node.kind}</span>
      <span className="text-sm">{node.label}</span>
      {node.status && <StatusBadge status={node.status} showLabel={false} />}
    </div>
  );

  return (
    <div>
      {node.href ? <Link to={node.href}>{content}</Link> : content}
      {open &&
        hasChildren &&
        node.children!.map((child) => <TreeNode key={child.id} node={child} depth={depth + 1} />)}
    </div>
  );
}

export function ExecutionTree({ node, className }: ExecutionTreeProps) {
  return (
    <div className={cn('rounded-lg border border-border bg-card p-2', className)}>
      <p className="px-2 py-1 text-xs font-semibold uppercase text-muted-foreground">Execution Tree</p>
      <TreeNode node={node} />
    </div>
  );
}
