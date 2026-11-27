import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import type { ColumnDef } from '@tanstack/react-table';
import { useRuns } from '@/hooks/useApi';
import type { TestRun } from '@/types';
import { DataTable } from '@/components/Tables/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { DurationBadge } from '@/components/common/DurationBadge';
import { ExportButton } from '@/components/common/ExportButton';
import { FilterBar } from '@/components/Filters/FilterBar';
import { FilterChips } from '@/components/Filters/FilterChips';

const columns: ColumnDef<TestRun>[] = [
  { accessorKey: 'name', header: 'Name' },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: (info) => <StatusBadge status={info.getValue() as TestRun['status']} />,
  },
  { accessorKey: 'browser', header: 'Browser' },
  { accessorKey: 'environment', header: 'Environment' },
  { accessorKey: 'framework', header: 'Framework' },
  { accessorKey: 'language', header: 'Language' },
  {
    accessorKey: 'durationMs',
    header: 'Duration',
    cell: (info) => <DurationBadge ms={info.getValue() as number} />,
  },
  {
    id: 'counts',
    header: 'Pass/Fail/Skip',
    cell: ({ row }) => (
      <span className="text-xs text-muted-foreground">
        {row.original.passCount}/{row.original.failCount}/{row.original.skipCount}
      </span>
    ),
  },
];

export function RunsListPage() {
  const { data = [], isLoading } = useRuns();
  const navigate = useNavigate();

  if (isLoading) return <div className="text-muted-foreground">Loading runs...</div>;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">Test Runs</h2>
          <p className="text-sm text-muted-foreground">{data.length} runs</p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/runs/compare?a=run-100&b=run-101"
            className="rounded-md border border-border px-3 py-1.5 text-sm hover:bg-muted"
          >
            Compare Runs
          </Link>
          <ExportButton
            data={data as unknown as Record<string, unknown>[]}
            filename="test-runs"
            serverPdfPath="/api/runs/export/pdf"
          />
        </div>
      </div>
      <FilterBar />
      <FilterChips />
      <DataTable
        data={data}
        columns={columns}
        onRowClick={(row) => navigate(`/runs/${row.id}`)}
        searchPlaceholder="Search runs..."
      />
    </div>
  );
}
