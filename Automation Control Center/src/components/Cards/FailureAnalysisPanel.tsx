import type { FailureAnalysis } from '@/types';
import { FAILURE_CATEGORY_LABELS } from '@/utils/constants';
import { ArtifactStatus } from '@/components/common/ArtifactStatus';
import { ClipboardDocumentIcon } from '@heroicons/react/24/outline';

interface FailureAnalysisPanelProps {
  analysis: FailureAnalysis;
}

export function FailureAnalysisPanel({ analysis }: FailureAnalysisPanelProps) {
  const markdown = `## Failure Summary

| Field | Value |
|-------|-------|
| Failure Type | ${analysis.failureType} |
| Root Cause | ${analysis.rootCause} |
| Step Failed | ${analysis.stepFailed} |
| Category | ${FAILURE_CATEGORY_LABELS[analysis.possibleCategory]} |
| First Failed | ${analysis.firstFailedAt} |
| Retry | Attempt ${analysis.retryAttempt} |
`;

  const copyMarkdown = async () => {
    await navigator.clipboard.writeText(markdown);
  };

  const rows = [
    ['Failure Type', analysis.failureType],
    ['Root Cause', analysis.rootCause],
    ['Step Failed', analysis.stepFailed],
    ['Possible Category', FAILURE_CATEGORY_LABELS[analysis.possibleCategory]],
    ['First Failed', analysis.firstFailedAt],
    ['Retry', `Attempt ${analysis.retryAttempt}`],
  ];

  return (
    <div className="rounded-lg border border-status-failed/30 bg-status-failed/5 p-5">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-status-failed">Failure Summary</h3>
        <button
          type="button"
          onClick={copyMarkdown}
          className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 text-xs hover:bg-muted"
        >
          <ClipboardDocumentIcon className="h-3.5 w-3.5" />
          Copy as Markdown
        </button>
      </div>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="text-sm font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4">
        <p className="mb-2 text-xs text-muted-foreground">Artifacts</p>
        <ArtifactStatus artifacts={analysis.artifacts} />
      </div>
    </div>
  );
}
