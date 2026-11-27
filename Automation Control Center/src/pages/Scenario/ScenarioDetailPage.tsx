import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useScenario } from '@/hooks/useApi';
import { Breadcrumbs } from '@/components/Breadcrumbs/Breadcrumbs';
import { StatusBadge } from '@/components/common/StatusBadge';
import { FailureAnalysisPanel } from '@/components/Cards/FailureAnalysisPanel';
import { StepViewer } from '@/components/StepViewer/StepViewer';
import { ExecutionTimeline } from '@/components/Timeline/ExecutionTimeline';
import { LogViewer } from '@/components/LogViewer/LogViewer';
import { VideoPlayer } from '@/components/VideoPlayer/VideoPlayer';
import { ScreenshotViewer } from '@/components/ScreenshotViewer/ScreenshotViewer';
import { NetworkViewer } from '@/components/NetworkViewer/NetworkViewer';
import { ArtifactExplorer } from '@/components/Explorer/ArtifactExplorer';
import { ArtifactPreview } from '@/components/Explorer/ArtifactPreview';
import { ArtifactStatus } from '@/components/common/ArtifactStatus';
import type { ArtifactFile } from '@/types';
import { formatDuration, formatTime } from '@/utils/format';
import { cn } from '@/utils/cn';
import { ArrowDownTrayIcon } from '@heroicons/react/24/outline';

const TABS = ['Overview', 'Steps', 'Timeline', 'Logs', 'Video', 'Screenshot', 'Trace', 'Network', 'Downloads'] as const;
type Tab = (typeof TABS)[number];

const TAB_FOR_TYPE: Record<ArtifactFile['type'], Tab> = {
  screenshot: 'Screenshot',
  video: 'Video',
  trace: 'Trace',
  har: 'Network',
  log: 'Logs',
  report: 'Overview',
};

export function ScenarioDetailPage() {
  const { runId = '', scenarioId = '' } = useParams();
  const { data: scenario, isLoading } = useScenario(runId, scenarioId);
  const [tab, setTab] = useState<Tab>('Overview');
  const [selectedArtifact, setSelectedArtifact] = useState<ArtifactFile | null>(null);

  const handleArtifactSelect = (file: ArtifactFile) => {
    setSelectedArtifact(file);
    const target = TAB_FOR_TYPE[file.type];
    if (target) setTab(target);
  };

  if (isLoading || !scenario) {
    return <div className="text-muted-foreground">Loading scenario...</div>;
  }

  const showSidePreview = tab === 'Overview' && selectedArtifact;

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Runs', href: '/runs' },
          { label: 'Run', href: `/runs/${runId}` },
          { label: scenario.name },
        ]}
      />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">{scenario.name}</h2>
          <StatusBadge status={scenario.status} className="mt-2" />
        </div>
        <div className="text-sm text-muted-foreground">
          <p>Duration: {formatDuration(scenario.durationMs)}</p>
          <p>Started: {formatTime(scenario.startedAt)} · Finished: {formatTime(scenario.finishedAt)}</p>
          <p>Environment: {scenario.environment} · Browser: {scenario.browser}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className={cn('space-y-4', showSidePreview ? 'lg:col-span-3' : 'lg:col-span-12')}>
          <ArtifactExplorer
            artifacts={scenario.artifacts}
            onSelect={handleArtifactSelect}
          />
        </div>

        {showSidePreview && (
          <div className="lg:col-span-3">
            <ArtifactPreview file={selectedArtifact} />
          </div>
        )}

        <div className={cn('space-y-4', showSidePreview ? 'lg:col-span-6' : 'lg:col-span-12')}>
          <div className="flex flex-wrap gap-1 border-b border-border">
            {TABS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={cn(
                  'px-3 py-2 text-sm border-b-2 -mb-px',
                  tab === t ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground',
                )}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="min-h-[280px]">
            {tab === 'Overview' && (
              <div className="space-y-4">
                {scenario.failureAnalysis && (
                  <FailureAnalysisPanel analysis={scenario.failureAnalysis} />
                )}
                <ArtifactStatus artifacts={scenario.artifactStatus} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-lg border border-border bg-card p-4">
                    <p className="text-xs text-muted-foreground">Failure Reason</p>
                    <p className="text-sm font-medium break-words">{scenario.failureReason ?? '—'}</p>
                  </div>
                  <div className="rounded-lg border border-border bg-card p-4">
                    <p className="text-xs text-muted-foreground">Current URL</p>
                    <p className="break-all font-mono text-sm">{scenario.currentUrl ?? '—'}</p>
                  </div>
                </div>
              </div>
            )}

            {tab === 'Steps' && <StepViewer steps={scenario.steps} />}
            {tab === 'Timeline' && <ExecutionTimeline events={scenario.timeline} />}
            {tab === 'Logs' && <LogViewer logs={scenario.logs} />}
            {tab === 'Video' && <VideoPlayer url={scenario.videoUrl} />}
            {tab === 'Screenshot' && (
              <ScreenshotViewer images={scenario.screenshotUrl ? [scenario.screenshotUrl] : []} />
            )}
            {tab === 'Trace' && (
              scenario.traceUrl ? (
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">Playwright trace archive</p>
                  <a
                    href={scenario.traceUrl}
                    download
                    className="inline-flex items-center gap-2 rounded-md border border-border px-4 py-2 text-sm hover:bg-muted"
                  >
                    <ArrowDownTrayIcon className="h-4 w-4" />
                    Download trace.zip
                  </a>
                </div>
              ) : (
                <p className="text-muted-foreground">No trace file recorded for this scenario.</p>
              )
            )}
            {tab === 'Network' && (
              scenario.network.length > 0 ? (
                <NetworkViewer requests={scenario.network} />
              ) : (
                <p className="text-muted-foreground">No network HAR recorded for this scenario.</p>
              )
            )}
            {tab === 'Downloads' && (
              <div className="space-y-4">
                <ArtifactStatus artifacts={scenario.artifactStatus} />
                {scenario.artifacts.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No downloadable artifacts for this scenario.</p>
                ) : (
                  <ul className="divide-y divide-border rounded-lg border border-border">
                    {scenario.artifacts.map((a) => (
                      <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                        <div className="min-w-0">
                          <p className="font-medium text-sm">{a.name}</p>
                          <p className="text-xs text-muted-foreground">{a.folder}</p>
                        </div>
                        {a.url ? (
                          <a
                            href={a.url}
                            download={a.name}
                            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-border px-3 py-1.5 text-xs hover:bg-muted"
                          >
                            <ArrowDownTrayIcon className="h-3.5 w-3.5" />
                            Download
                          </a>
                        ) : (
                          <span className="text-xs text-muted-foreground">Unavailable</span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
