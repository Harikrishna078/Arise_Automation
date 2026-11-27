import fs from 'fs';
import path from 'path';
import os from 'os';
import { reportsDir } from '../utils/path-util';
import {
  dashboardReportsDir,
  dashboardScenariosDir,
  dashboardRunFile,
  dashboardIndexFile,
  dashboardLiveFile,
} from '../utils/dashboard-path-util';
import { eventBus } from './event-bus';
import type {
  DashboardLiveStatus,
  DashboardRunIndexEntry,
  DashboardRunManifest,
  DashboardScenarioDetail,
  DashboardScenarioSummary,
  DashboardStep,
  DashboardTimelineEvent,
} from './dashboard-types';
import {
  aggregateRunStatus,
  buildExecutionMetadata,
  buildHeatmapFromRuns,
  mapCucumberStatus,
  slugify,
} from './dashboard-report-builder';
import { msBetween } from '../utils/duration-util';

interface ScenarioAccumulator {
  id: string;
  name: string;
  feature: string;
  status: string;
  durationMs: number;
  startedAt: string;
  finishedAt: string;
  tags: string[];
  errorMessage?: string;
  screenshotPath?: string;
  videoPath?: string;
  tracePath?: string;
  harPath?: string;
  steps: DashboardStep[];
  currentUrl?: string;
}

export class ReportingEngine {
  private readonly results: Array<{ name: string; status: string; durationMs: number }> = [];
  private runId = '';
  private runName = 'Test Run';
  private startedAt = new Date().toISOString();
  private scenarios = new Map<string, ScenarioAccumulator>();
  private timeline: DashboardTimelineEvent[] = [];
  private env = 'dev';
  private browser = 'chromium';
  private backend = 'playwright';
  private tags: string[] = [];
  private totalScenarios = 0;
  private completedScenarios = 0;

  constructor() {
    eventBus.on('suite:start', (p) => {
      this.runId = `run-${Date.now()}`;
      this.startedAt = new Date().toISOString();
      this.env = String(p.env ?? process.env.AUTO_ENV ?? 'dev');
      this.browser = process.env.AUTO_BROWSER ?? 'chromium';
      this.backend = process.env.AUTO_BACKEND ?? 'playwright';
      this.runName = String(p.name ?? process.env.AUTO_RUN_NAME ?? 'Automation Test Run');
      this.tags = Array.isArray(p.tags) ? p.tags.map(String) : [];
      this.totalScenarios = Number(p.totalScenarios ?? 0);
      this.writeLive({ currentScenario: 'Starting suite...' });
      this.writePartialManifest('running');
    });

    eventBus.on('scenario:start', (p) => {
      const name = String(p.name ?? 'unknown');
      const id = slugify(name);
      this.scenarios.set(id, {
        id,
        name,
        feature: String(p.feature ?? 'feature'),
        status: 'running',
        durationMs: 0,
        startedAt: new Date().toISOString(),
        finishedAt: '',
        tags: Array.isArray(p.tags) ? p.tags.map(String) : [],
        steps: [],
      });
      this.writeLive({ currentScenario: name });
      this.timeline.push({
        id: `tl-${this.timeline.length}`,
        label: name,
        timestamp: new Date().toISOString(),
        status: 'running',
      });
    });

    eventBus.on('scenario:end', (p) => {
      const name = String(p.name ?? 'unknown');
      const id = slugify(name);
      const acc = this.scenarios.get(id) ?? {
        id,
        name,
        feature: String(p.feature ?? 'feature'),
        status: 'unknown',
        durationMs: 0,
        startedAt: new Date().toISOString(),
        finishedAt: new Date().toISOString(),
        tags: [],
        steps: [],
      };
      acc.status = String(p.status ?? 'unknown');
      acc.durationMs = Number(p.durationMs ?? 0) || msBetween(acc.startedAt, acc.finishedAt);
      acc.finishedAt = String(p.finishedAt ?? new Date().toISOString());
      if (p.startedAt) acc.startedAt = String(p.startedAt);
      acc.errorMessage = p.errorMessage ? String(p.errorMessage) : undefined;
      acc.screenshotPath = p.screenshotPath ? String(p.screenshotPath) : undefined;
      acc.videoPath = p.videoPath ? String(p.videoPath) : undefined;
      acc.tracePath = p.tracePath ? String(p.tracePath) : undefined;
      acc.harPath = p.harPath ? String(p.harPath) : undefined;
      acc.currentUrl = p.currentUrl ? String(p.currentUrl) : undefined;
      if (Array.isArray(p.steps)) acc.steps = p.steps as DashboardStep[];
      this.scenarios.set(id, acc);
      this.completedScenarios += 1;

      this.results.push({ name, status: acc.status, durationMs: acc.durationMs });

      const tl = this.timeline.find((t) => t.label === name && t.status === 'running');
      if (tl) tl.status = mapCucumberStatus(acc.status);

      this.writeLive({ currentScenario: name, completed: this.completedScenarios });
      this.writeScenarioFile(acc);
      this.writePartialManifest('running');
    });

    eventBus.on('suite:end', () => {
      this.clearLive();
    });
  }

  private writeLive(partial: { currentScenario: string; completed?: number }): void {
    const dir = dashboardReportsDir();
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const live: DashboardLiveStatus = {
      runId: this.runId,
      runName: this.runName,
      status: 'running',
      currentScenario: partial.currentScenario,
      startedAt: this.startedAt,
      browser: this.browser,
      environment: this.env,
      progress: {
        completed: partial.completed ?? this.completedScenarios,
        total: this.totalScenarios || this.scenarios.size || 1,
      },
    };
    fs.writeFileSync(dashboardLiveFile(), JSON.stringify(live, null, 2));
  }

  private clearLive(): void {
    const f = dashboardLiveFile();
    if (fs.existsSync(f)) fs.unlinkSync(f);
  }

  private writeScenarioFile(s: ScenarioAccumulator): void {
    const scenDir = dashboardScenariosDir(this.runId);
    if (!fs.existsSync(scenDir)) fs.mkdirSync(scenDir, { recursive: true });
    const durationMs = s.durationMs || msBetween(s.startedAt, s.finishedAt);
    const detail: DashboardScenarioDetail = {
      id: s.id,
      runId: this.runId,
      name: s.name,
      feature: s.feature,
      status: mapCucumberStatus(s.status),
      durationMs,
      startedAt: s.startedAt,
      finishedAt: s.finishedAt || new Date().toISOString(),
      browser: this.browser,
      framework: 'Playwright',
      language: 'TypeScript',
      environment: this.env,
      backend: this.backend,
      failureReason: s.errorMessage,
      actualResult: s.errorMessage,
      currentUrl: s.currentUrl,
      screenshotPath: s.screenshotPath,
      videoPath: s.videoPath,
      tracePath: s.tracePath,
      harPath: s.harPath,
      steps: s.steps,
      tags: s.tags,
    };
    fs.writeFileSync(path.join(scenDir, `${s.id}.json`), JSON.stringify(detail, null, 2));
  }

  private writePartialManifest(runStatus: 'running' | 'passed' | 'failed' | 'mixed'): void {
    const dir = dashboardReportsDir();
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    const summaries: DashboardScenarioSummary[] = [...this.scenarios.values()].map((s) => ({
      id: s.id,
      runId: this.runId,
      name: s.name,
      feature: s.feature,
      status: mapCucumberStatus(s.status),
      durationMs: s.durationMs || msBetween(s.startedAt, s.finishedAt),
    }));

    const passCount = summaries.filter((s) => s.status === 'passed').length;
    const failCount = summaries.filter((s) => s.status === 'failed').length;
    const skipCount = summaries.filter((s) => s.status === 'skipped').length;
    const finishedAt = new Date().toISOString();
    const durationMs = new Date(finishedAt).getTime() - new Date(this.startedAt).getTime();

    const manifest: DashboardRunManifest = {
      id: this.runId,
      name: this.runName,
      status: runStatus === 'running' ? 'running' : aggregateRunStatus({ passed: passCount, failed: failCount, skipped: skipCount }),
      startedAt: this.startedAt,
      finishedAt: runStatus === 'running' ? finishedAt : finishedAt,
      durationMs,
      framework: 'Cucumber',
      language: 'TypeScript',
      backend: this.backend,
      browser: this.browser,
      environment: this.env,
      passCount,
      failCount,
      skipCount,
      tags: this.tags,
      executionMode: process.env.AUTO_PARALLEL === 'true' ? 'parallel' : 'sequential',
      scenarios: summaries,
      metadata: buildExecutionMetadata(),
      timeline: this.timeline.map((t, i) => ({ ...t, id: `tl-${i}` })),
    };

    fs.writeFileSync(dashboardRunFile(this.runId), JSON.stringify(manifest, null, 2));
  }

  writeHtmlReport(): string {
    if (!fs.existsSync(reportsDir())) fs.mkdirSync(reportsDir(), { recursive: true });
    const stamp = Date.now();
    const filePath = `${reportsDir()}/report_${stamp}.html`;
    const rows = this.results
      .map(
        (r) =>
          `<tr><td>${r.name}</td><td class="${r.status}">${r.status}</td><td>${r.durationMs}ms</td></tr>`,
      )
      .join('');
    const html = `<!DOCTYPE html><html><head><title>Automation Report</title>
      <style>body{font-family:sans-serif} .passed{color:green} .failed{color:red}</style></head>
      <body><h1>Test Report</h1><table border="1"><tr><th>Scenario</th><th>Status</th><th>Duration</th></tr>${rows}</table></body></html>`;
    fs.writeFileSync(filePath, html);
    return filePath;
  }

  writeDashboardReports(): string {
    const dir = dashboardReportsDir();
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    const finishedAt = new Date().toISOString();
    const durationMs = new Date(finishedAt).getTime() - new Date(this.startedAt).getTime();

    const summaries: DashboardScenarioSummary[] = [...this.scenarios.values()].map((s) => ({
      id: s.id,
      runId: this.runId,
      name: s.name,
      feature: s.feature,
      status: mapCucumberStatus(s.status),
      durationMs: s.durationMs || msBetween(s.startedAt, s.finishedAt),
    }));

    const passCount = summaries.filter((s) => s.status === 'passed').length;
    const failCount = summaries.filter((s) => s.status === 'failed').length;
    const skipCount = summaries.filter((s) => s.status === 'skipped').length;

    const manifest: DashboardRunManifest = {
      id: this.runId,
      name: this.runName,
      status: aggregateRunStatus({ passed: passCount, failed: failCount, skipped: skipCount }),
      startedAt: this.startedAt,
      finishedAt,
      durationMs,
      framework: 'Cucumber',
      language: 'TypeScript',
      backend: this.backend,
      browser: this.browser,
      environment: this.env,
      passCount,
      failCount,
      skipCount,
      tags: this.tags,
      executionMode: process.env.AUTO_PARALLEL === 'true' ? 'parallel' : 'sequential',
      scenarios: summaries,
      metadata: buildExecutionMetadata(),
      timeline: this.timeline.map((t, i) => ({ ...t, id: `tl-${i}` })),
    };

    const runPath = dashboardRunFile(this.runId);
    fs.writeFileSync(runPath, JSON.stringify(manifest, null, 2));

    const scenDir = dashboardScenariosDir(this.runId);
    if (!fs.existsSync(scenDir)) fs.mkdirSync(scenDir, { recursive: true });

    for (const s of this.scenarios.values()) {
      const durationMs = s.durationMs || msBetween(s.startedAt, s.finishedAt);
      const detail: DashboardScenarioDetail = {
        id: s.id,
        runId: this.runId,
        name: s.name,
        feature: s.feature,
        status: mapCucumberStatus(s.status),
        durationMs,
        startedAt: s.startedAt,
        finishedAt: s.finishedAt,
        browser: this.browser,
        framework: 'Playwright',
        language: 'TypeScript',
        environment: this.env,
        backend: this.backend,
        failureReason: s.errorMessage,
        actualResult: s.errorMessage,
        currentUrl: s.currentUrl,
        screenshotPath: s.screenshotPath,
        videoPath: s.videoPath,
        tracePath: s.tracePath,
        harPath: s.harPath,
        steps: s.steps.map((step) => ({
          ...step,
          durationMs: step.durationMs || Math.round(durationMs / Math.max(s.steps.length, 1)),
        })),
        tags: s.tags,
      };
      fs.writeFileSync(path.join(scenDir, `${s.id}.json`), JSON.stringify(detail, null, 2));
    }

    const index = this.loadOrCreateIndex();
    const entry: DashboardRunIndexEntry = {
      id: manifest.id,
      name: manifest.name,
      status: manifest.status,
      startedAt: manifest.startedAt,
      finishedAt: manifest.finishedAt,
      durationMs: manifest.durationMs,
      browser: manifest.browser,
      environment: manifest.environment,
      framework: manifest.framework,
      language: manifest.language,
      backend: manifest.backend,
      passCount,
      failCount,
      skipCount,
      tags: manifest.tags,
    };
    index.unshift(entry);
    fs.writeFileSync(dashboardIndexFile(), JSON.stringify(index.slice(0, 100), null, 2));

    const heatmap = buildHeatmapFromRuns(index);
    fs.writeFileSync(path.join(dir, 'heatmap.json'), JSON.stringify(heatmap, null, 2));

    return runPath;
  }

  private loadOrCreateIndex(): DashboardRunIndexEntry[] {
    const file = dashboardIndexFile();
    if (!fs.existsSync(file)) return [];
    try {
      return JSON.parse(fs.readFileSync(file, 'utf8')) as DashboardRunIndexEntry[];
    } catch {
      return [];
    }
  }
}

export const reportingEngine = new ReportingEngine();
