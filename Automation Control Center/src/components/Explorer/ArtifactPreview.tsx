import type { ArtifactFile } from '@/types';
import { VideoPlayer } from '@/components/VideoPlayer/VideoPlayer';
import { ScreenshotViewer } from '@/components/ScreenshotViewer/ScreenshotViewer';
import { ArrowDownTrayIcon } from '@heroicons/react/24/outline';

interface ArtifactPreviewProps {
  file: ArtifactFile | null;
}

export function ArtifactPreview({ file }: ArtifactPreviewProps) {
  if (!file) {
    return (
      <div className="flex min-h-[200px] items-center justify-center rounded-lg border border-dashed border-border bg-card p-6 text-center text-sm text-muted-foreground">
        Select a file from the artifact tree to preview
      </div>
    );
  }

  const downloadHref = file.url ?? '#';

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-2">
        <div className="min-w-0">
          <p className="truncate font-medium text-sm">{file.name}</p>
          <p className="truncate text-xs text-muted-foreground">{file.folder}</p>
        </div>
        {file.url && (
          <a
            href={downloadHref}
            download={file.name}
            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-border px-2 py-1 text-xs hover:bg-muted"
          >
            <ArrowDownTrayIcon className="h-3.5 w-3.5" />
            Download
          </a>
        )}
      </div>

      <div className="p-4">
        {file.type === 'screenshot' && file.url && (
          <ScreenshotViewer images={[file.url]} />
        )}
        {file.type === 'screenshot' && !file.url && (
          <p className="text-sm text-muted-foreground">Screenshot file not available via API.</p>
        )}
        {file.type === 'video' && <VideoPlayer url={file.url} />}
        {file.type === 'trace' && (
          file.url ? (
            <a href={file.url} download className="text-sm text-primary hover:underline">
              Download trace.zip — open in Playwright Trace Viewer
            </a>
          ) : (
            <p className="text-sm text-muted-foreground">Trace not available.</p>
          )
        )}
        {file.type === 'har' && file.url && (
          <p className="text-sm">
            <a href={file.url} download className="text-primary hover:underline">Download HAR</a>
            {' '}— view network requests in the Network tab
          </p>
        )}
        {file.type === 'log' && (
          <p className="text-sm text-muted-foreground">Open the Logs tab for step-by-step execution log.</p>
        )}
        {file.type === 'report' && (
          <pre className="max-h-96 overflow-auto rounded-md bg-muted p-4 text-xs">Scenario report JSON</pre>
        )}
      </div>
    </div>
  );
}
