import fs from 'fs';
import path from 'path';
import {
  SCREENSHOTS_DIR,
  VIDEOS_DIR,
  TRACES_DIR,
  NETWORK_DIR,
} from './paths';
import type { ScenarioDetailFile } from './report-store';
import { categorizeFailure } from './failure-analytics';

export function artifactUrl(absPath: string): string | undefined {
  if (!absPath || !fs.existsSync(absPath)) return undefined;
  const normalized = path.resolve(absPath);
  const under = (root: string) =>
    normalized.toLowerCase().startsWith(path.resolve(root).toLowerCase());

  if (under(SCREENSHOTS_DIR)) {
    return `/artifacts/screenshots/${path.basename(normalized)}`;
  }
  if (under(VIDEOS_DIR)) {
    const rel = path.relative(VIDEOS_DIR, normalized).replace(/\\/g, '/');
    return `/artifacts/videos/${rel}`;
  }
  if (under(TRACES_DIR)) {
    return `/artifacts/traces/${path.basename(normalized)}`;
  }
  if (under(NETWORK_DIR)) {
    return `/artifacts/network/${path.basename(normalized)}`;
  }
  return undefined;
}

function fileState(absPath?: string): 'available' | 'missing' {
  return absPath && fs.existsSync(absPath) ? 'available' : 'missing';
}

function formatLogTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString('en-US', { hour12: false });
  } catch {
    return '';
  }
}

function normalizeStepStatus(
  step: { status: string },
  index: number,
  steps: { status: string }[],
  scenarioStatus: string,
): string {
  if (step.status === 'failed' || step.status === 'passed' || step.status === 'skipped') {
    return step.status;
  }
  if (scenarioStatus === 'failed') {
    const failedIdx = steps.findIndex((s) => s.status === 'failed');
    const failAt = failedIdx >= 0 ? failedIdx : steps.length - 1;
    if (index < failAt) return 'passed';
    if (index === failAt) return 'failed';
    return 'skipped';
  }
  if (scenarioStatus === 'passed') return 'passed';
  return step.status;
}

function buildLogsFromSteps(detail: ScenarioDetailFile) {
  const logs: Array<{ level: string; message: string; timestamp: string }> = [];
  logs.push({
    level: 'INFO',
    message: `Scenario started: ${detail.name}`,
    timestamp: formatLogTime(detail.startedAt),
  });
  const steps = detail.steps ?? [];
  for (let i = 0; i < steps.length; i++) {
    const step = steps[i] as {
      keyword?: string;
      name: string;
      status: string;
      errorMessage?: string;
      timestamp?: string;
    };
    const status = normalizeStepStatus(step, i, steps as { status: string }[], detail.status);
    const prefix = step.keyword ? `${step.keyword.trim()} ` : '';
    logs.push({
      level: status === 'failed' ? 'ERROR' : status === 'skipped' ? 'WARN' : 'INFO',
      message: `${prefix}${step.name}`,
      timestamp: formatLogTime(step.timestamp ?? detail.startedAt),
    });
    if (step.errorMessage && status === 'failed') {
      logs.push({
        level: 'ERROR',
        message: step.errorMessage.split('\n')[0],
        timestamp: formatLogTime(step.timestamp ?? detail.finishedAt),
      });
    }
  }
  logs.push({
    level: detail.status === 'failed' ? 'ERROR' : 'INFO',
    message: `Scenario ${detail.status}: ${detail.name} (${detail.durationMs ?? 0}ms)`,
    timestamp: formatLogTime(detail.finishedAt),
  });
  return logs;
}

function buildTimeline(detail: ScenarioDetailFile) {
  const steps = detail.steps ?? [];
  return steps.map((step, i) => {
    const s = step as { id?: string; name: string; status: string; timestamp?: string };
    return {
      id: s.id ?? `tl-${i}`,
      label: s.name,
      timestamp: s.timestamp ?? detail.startedAt,
      status: normalizeStepStatus(s, i, steps as { status: string }[], detail.status),
    };
  });
}

function parseHar(harPath?: string) {
  if (!harPath || !fs.existsSync(harPath)) return [];
  try {
    const har = JSON.parse(fs.readFileSync(harPath, 'utf8')) as {
      log?: { entries?: Array<{ request: { method: string; url: string }; response: { status: number }; time: number }> };
    };
    return (har.log?.entries ?? []).slice(0, 100).map((entry, i) => ({
      id: `net-${i}`,
      method: entry.request.method,
      url: entry.request.url,
      status: entry.response.status,
      durationMs: Math.round(entry.time),
    }));
  } catch {
    return [];
  }
}

function resolveDurationMs(detail: ScenarioDetailFile): number {
  const raw = detail.durationMs as number | null | undefined;
  if (raw && raw > 0) return raw;
  if (detail.startedAt && detail.finishedAt) {
    const ms = new Date(detail.finishedAt).getTime() - new Date(detail.startedAt).getTime();
    if (ms > 0) return ms;
  }
  return 0;
}

export function enrichScenarioDetail(detail: ScenarioDetailFile) {
  const ext = detail as ScenarioDetailFile & {
    videoPath?: string;
    tracePath?: string;
    harPath?: string;
  };

  const durationMs = resolveDurationMs(detail);
  const screenshotUrl = ext.screenshotPath ? artifactUrl(ext.screenshotPath) : undefined;
  const videoUrl = ext.videoPath ? artifactUrl(ext.videoPath) : undefined;
  const traceUrl = ext.tracePath ? artifactUrl(ext.tracePath) : undefined;
  const harUrl = ext.harPath ? artifactUrl(ext.harPath) : undefined;

  const artifacts = [
    ...(screenshotUrl
      ? [{
          id: 'screenshot',
          name: path.basename(ext.screenshotPath!),
          path: ext.screenshotPath!,
          type: 'screenshot' as const,
          folder: 'Screenshots',
          url: screenshotUrl,
        }]
      : []),
    ...(videoUrl
      ? [{
          id: 'video',
          name: path.basename(ext.videoPath!),
          path: ext.videoPath!,
          type: 'video' as const,
          folder: 'Videos',
          url: videoUrl,
        }]
      : []),
    ...(traceUrl
      ? [{
          id: 'trace',
          name: path.basename(ext.tracePath!),
          path: ext.tracePath!,
          type: 'trace' as const,
          folder: 'Trace',
          url: traceUrl,
        }]
      : []),
    ...(harUrl
      ? [{
          id: 'har',
          name: path.basename(ext.harPath!),
          path: ext.harPath!,
          type: 'har' as const,
          folder: 'Network',
          url: harUrl,
        }]
      : []),
  ];

  const logs = buildLogsFromSteps({ ...detail, durationMs });
  const network = parseHar(ext.harPath);

  const normalizedSteps = (detail.steps ?? []).map((step, i) => {
    const s = step as { status: string };
    return {
      ...(step as object),
      status: normalizeStepStatus(s, i, (detail.steps ?? []) as { status: string }[], detail.status),
    };
  });

  const artifactStatus = {
    video: fileState(ext.videoPath),
    screenshot: fileState(ext.screenshotPath),
    trace: fileState(ext.tracePath),
    har: fileState(ext.harPath),
    logs: logs.length ? ('available' as const) : ('missing' as const),
  };

  const failureAnalysis = detail.failureReason
    ? {
        failureType: detail.failureReason.toLowerCase().includes('timeout') ? 'Timeout' : 'Error',
        rootCause: detail.failureReason.split('\n')[0],
        stepFailed:
          (detail.steps as { name: string }[])?.at(-1)?.name ?? 'Unknown',
        possibleCategory: categorizeFailure(detail.failureReason),
        firstFailedAt: detail.finishedAt,
        retryAttempt: 0,
        artifacts: artifactStatus,
      }
    : undefined;

  return {
    ...detail,
    durationMs,
    steps: normalizedSteps,
    logs,
    network,
    timeline: buildTimeline(detail),
    artifacts,
    artifactStatus,
    videoUrl,
    screenshotUrl,
    traceUrl,
    harUrl,
    failureAnalysis,
  };
}
