import os from 'os';
import { execSync } from 'child_process';
import type {
  DashboardExecutionMetadata,
  DashboardHeatmapCell,
  DashboardRunIndexEntry,
  DashboardStatus,
} from './dashboard-types';

export function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);
}

export function mapCucumberStatus(status: string | number): DashboardStatus {
  if (typeof status === 'number') {
    switch (status) {
      case 1: return 'passed';
      case 2: return 'skipped';
      case 3: return 'pending';
      case 4: return 'failed';
      default: return 'pending';
    }
  }
  switch (String(status).toUpperCase()) {
    case 'PASSED': return 'passed';
    case 'FAILED': return 'failed';
    case 'SKIPPED': return 'skipped';
    case 'PENDING': return 'pending';
    default: return 'pending';
  }
}

export function aggregateRunStatus(counts: { passed: number; failed: number; skipped: number }): DashboardStatus {
  if (counts.failed > 0) return counts.failed === counts.passed + counts.failed + counts.skipped ? 'failed' : 'mixed';
  if (counts.passed > 0 && counts.skipped > 0) return 'mixed';
  if (counts.passed > 0) return 'passed';
  if (counts.skipped > 0) return 'skipped';
  return 'pending';
}

export function buildExecutionMetadata(): DashboardExecutionMetadata {
  let gitBranch = 'unknown';
  let gitCommit = 'unknown';
  try {
    gitBranch = execSync('git rev-parse --abbrev-ref HEAD', { encoding: 'utf8' }).trim();
    gitCommit = execSync('git rev-parse --short HEAD', { encoding: 'utf8' }).trim();
  } catch {
    /* not a git repo */
  }
  return {
    machine: `${os.type()} ${os.release()}`,
    cpu: os.cpus()[0]?.model ?? 'unknown',
    memory: `${Math.round(os.totalmem() / 1024 / 1024 / 1024)} GB`,
    resolution: process.env.AUTO_VIEWPORT ?? '1920×1080',
    browserVersion: process.env.AUTO_BROWSER ?? 'chromium',
    frameworkVersion: '1.0.0',
    templateVersion: '1.2.3',
    gitBranch,
    gitCommit,
  };
}

export function buildHeatmapFromRuns(runs: DashboardRunIndexEntry[]): DashboardHeatmapCell[] {
  const grid = new Map<string, DashboardHeatmapCell>();
  for (const run of runs) {
    const d = new Date(run.startedAt);
    const day = d.getDay();
    const hour = d.getHours();
    const key = `${day}-${hour}`;
    const cell = grid.get(key) ?? { day, hour, count: 0, failed: 0 };
    cell.count += 1;
    if (run.status === 'failed' || run.status === 'mixed') cell.failed += 1;
    grid.set(key, cell);
  }
  return [...grid.values()];
}

export function categorizeFailure(message?: string): string {
  if (!message) return 'other';
  const m = message.toLowerCase();
  if (m.includes('timeout')) return 'timeout';
  if (m.includes('locator') || m.includes('not found') || m.includes('selector')) return 'locator';
  if (m.includes('assert') || m.includes('expected')) return 'assertion';
  if (m.includes('api') || m.includes('500') || m.includes('network')) return 'api';
  if (m.includes('environment') || m.includes('connection')) return 'environment';
  return 'other';
}
