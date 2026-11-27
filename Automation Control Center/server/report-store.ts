import fs from 'fs';
import path from 'path';
import { DASHBOARD_DIR, LOGS_DIR, SCREENSHOTS_DIR } from './paths';

export function readJson<T>(filePath: string): T | null {
  if (!fs.existsSync(filePath)) return null;
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
  } catch {
    return null;
  }
}

export function listRunFiles(): string[] {
  if (!fs.existsSync(DASHBOARD_DIR)) return [];
  return fs
    .readdirSync(DASHBOARD_DIR)
    .filter((f) => f.startsWith('run-') && f.endsWith('.json'))
    .map((f) => path.join(DASHBOARD_DIR, f));
}

export function loadRunIndex(): RunIndexEntry[] {
  const indexPath = path.join(DASHBOARD_DIR, 'index.json');
  const fromIndex = readJson<RunIndexEntry[]>(indexPath);
  if (fromIndex?.length) return fromIndex;

  return listRunFiles()
    .map((f) => readJson<RunManifest>(f))
    .filter((r): r is RunManifest => !!r)
    .map(manifestToIndex);
}

export interface RunIndexEntry {
  id: string;
  name: string;
  status: string;
  startedAt: string;
  finishedAt: string;
  durationMs: number;
  browser: string;
  environment: string;
  framework: string;
  language: string;
  backend: string;
  passCount: number;
  failCount: number;
  skipCount: number;
  tags: string[];
  executionMode?: string;
}

export interface RunManifest extends RunIndexEntry {
  scenarios: ScenarioSummary[];
  metadata: Record<string, string>;
  timeline: Array<{ id: string; label: string; timestamp: string; status: string }>;
  executionMode: string;
}

export interface ScenarioSummary {
  id: string;
  runId: string;
  name: string;
  feature: string;
  status: string;
  durationMs: number;
}

export interface ScenarioDetailFile extends ScenarioSummary {
  startedAt: string;
  finishedAt: string;
  browser: string;
  framework: string;
  language: string;
  environment: string;
  backend: string;
  failureReason?: string;
  actualResult?: string;
  currentUrl?: string;
  screenshotPath?: string;
  videoPath?: string;
  tracePath?: string;
  harPath?: string;
  steps: unknown[];
  tags: string[];
}

function manifestToIndex(m: RunManifest): RunIndexEntry {
  return {
    id: m.id,
    name: m.name,
    status: m.status,
    startedAt: m.startedAt,
    finishedAt: m.finishedAt,
    durationMs: m.durationMs,
    browser: m.browser,
    environment: m.environment,
    framework: m.framework,
    language: m.language,
    backend: m.backend,
    passCount: m.passCount,
    failCount: m.failCount,
    skipCount: m.skipCount,
    tags: m.tags ?? [],
    executionMode: m.executionMode,
  };
}

export function loadRun(runId: string): RunManifest | null {
  const direct = path.join(DASHBOARD_DIR, `${runId}.json`);
  if (fs.existsSync(direct)) return readJson<RunManifest>(direct);
  const alt = path.join(DASHBOARD_DIR, `run-${runId}.json`);
  return readJson<RunManifest>(alt);
}

export function loadScenario(runId: string, scenarioId: string): ScenarioDetailFile | null {
  const p = path.join(DASHBOARD_DIR, runId, 'scenarios', `${scenarioId}.json`);
  return readJson<ScenarioDetailFile>(p);
}

export function loadLive() {
  return readJson(path.join(DASHBOARD_DIR, 'live.json'));
}

export function loadHeatmap() {
  return readJson(path.join(DASHBOARD_DIR, 'heatmap.json')) ?? [];
}

export function parseLogTail(maxLines = 200): Array<{ level: string; message: string; timestamp: string }> {
  if (!fs.existsSync(LOGS_DIR)) return [];
  const files = fs.readdirSync(LOGS_DIR).filter((f) => f.endsWith('.log')).sort().reverse();
  if (!files.length) return [];
  const content = fs.readFileSync(path.join(LOGS_DIR, files[0]), 'utf8');
  const lines = content.split('\n').slice(-maxLines);
  return lines
    .filter(Boolean)
    .map((line) => {
      const match = line.match(/^(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2},\d{3}) - .* - (\w+) - (.*)$/);
      if (!match) return { level: 'INFO' as const, message: line, timestamp: '' };
      return { level: match[2], message: match[3], timestamp: match[1].split(' ')[1] };
    });
}

export function artifactUrl(absPath: string): string | undefined {
  if (!absPath || !fs.existsSync(absPath)) return undefined;
  if (absPath.startsWith(SCREENSHOTS_DIR)) {
    return `/artifacts/screenshots/${path.basename(absPath)}`;
  }
  return undefined;
}

/** @deprecated use scenario-enricher.artifactUrl */

import { resolveQueryDateRange, isRunInDateRange } from './date-range';

export function applyFilters<T extends RunIndexEntry>(runs: T[], query: Record<string, string>): T[] {
  const { dateFrom, dateTo } = resolveQueryDateRange(query);
  return runs.filter((r) => {
    if (dateFrom || dateTo) {
      if (!isRunInDateRange(r.startedAt, dateFrom, dateTo)) return false;
    }
    if (query.browser && r.browser !== query.browser) return false;
    if (query.environment && r.environment !== query.environment) return false;
    if (query.status && r.status !== query.status) return false;
    if (query.framework && r.framework !== query.framework) return false;
    if (query.language && r.language !== query.language) return false;
    if (query.runId && r.id !== query.runId) return false;
    if (query.search) {
      const q = query.search.toLowerCase();
      if (!`${r.name} ${r.id}`.toLowerCase().includes(q)) return false;
    }
    return true;
  });
}

export function buildDashboardStats(runs: RunIndexEntry[], flakyRate = 0) {
  const passed = runs.reduce((s, r) => s + r.passCount, 0);
  const failed = runs.reduce((s, r) => s + r.failCount, 0);
  const skipped = runs.reduce((s, r) => s + r.skipCount, 0);
  const totalRuns = runs.length;
  const total = passed + failed + skipped;
  return {
    totalRuns,
    passed,
    failed,
    skipped,
    successRate: total ? Math.round((passed / total) * 100) : 0,
    health: {
      passRate: total ? Math.round((passed / total) * 100) : 0,
      flakyRate,
      avgDurationMs: runs.length ? runs.reduce((s, r) => s + r.durationMs, 0) / runs.length : 0,
      environmentStatus: failed > 0 ? 'degraded' : 'healthy',
      artifactsComplete: true,
      overallScore: total ? Math.min(100, Math.round((passed / total) * 100) + 5) : 0,
    },
    recentRuns: runs.slice(0, 5),
  };
}
