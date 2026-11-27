import express from 'express';
import cors from 'cors';
import {
  applyFilters,
  buildDashboardStats,
  loadHeatmap,
  loadLive,
  loadRun,
  loadRunIndex,
  loadScenario,
  parseLogTail,
} from './report-store';
import { enrichScenarioDetail } from './scenario-enricher';
import { listAllArtifacts } from './artifact-store';
import {
  collectFailureRecords,
  buildFailureDistribution,
  buildFailureCategories,
  buildTopFailedScenarios,
  buildTopFailedModules,
  computeFlakyRate,
} from './failure-analytics';
import { loadServerSettings, saveServerSettings } from './settings-store';
import { dispatchNotification, readNotificationLog } from './notifications';
import { runCloudSync, getCloudSyncStatus } from './cloud-sync';
import { generateRunsPdf } from './pdf-export';
import {
  DASHBOARD_DIR,
  LOGS_DIR,
  SCREENSHOTS_DIR,
  VIDEOS_DIR,
  TRACES_DIR,
  NETWORK_DIR,
  PORT,
  REPO_ROOT,
} from './paths';

const app = express();
app.use(cors());
app.use(express.json());

app.use('/artifacts/screenshots', express.static(SCREENSHOTS_DIR));
app.use('/artifacts/logs', express.static(LOGS_DIR));
app.use('/artifacts/videos', express.static(VIDEOS_DIR));
app.use('/artifacts/traces', express.static(TRACES_DIR));
app.use('/artifacts/network', express.static(NETWORK_DIR));

function analyticsForRuns(runs: ReturnType<typeof loadRunIndex>) {
  const failures = collectFailureRecords(runs);
  const flakyRate = computeFlakyRate(failures, runs);
  return {
    failures,
    flakyRate,
    failureDistribution: buildFailureDistribution(failures),
    failureCategories: buildFailureCategories(failures, runs),
    topFailedScenarios: buildTopFailedScenarios(failures),
    topFailedModules: buildTopFailedModules(failures),
  };
}

app.get('/api/health', (_req, res) => {
  const runs = loadRunIndex();
  res.json({ ok: true, repoRoot: REPO_ROOT, dashboardDir: DASHBOARD_DIR, runCount: runs.length });
});

app.get('/api/live', (_req, res) => {
  res.json(loadLive());
});

app.get('/api/dashboard', (req, res) => {
  const runs = applyFilters(loadRunIndex(), req.query as Record<string, string>);
  const { flakyRate, failureDistribution } = analyticsForRuns(runs);
  const stats = buildDashboardStats(runs, flakyRate);
  const heatmap = loadHeatmap();
  res.json({
    ...stats,
    trend: runs.slice(0, 14).map((r) => ({
      date: new Date(r.startedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      passed: r.passCount,
      failed: r.failCount,
      skipped: r.skipCount,
    })),
    failureDistribution,
    heatmap,
  });
});

app.get('/api/runs', (req, res) => {
  res.json(applyFilters(loadRunIndex(), req.query as Record<string, string>));
});

app.get('/api/runs/export/pdf', async (req, res) => {
  const runs = applyFilters(loadRunIndex(), req.query as Record<string, string>);
  try {
    const pdf = await generateRunsPdf(runs);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="test-runs.pdf"');
    res.send(pdf);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'PDF export failed' });
  }
});

app.get('/api/runs/compare', (req, res) => {
  const a = String(req.query.a ?? '');
  const b = String(req.query.b ?? '');
  const runA = loadRun(a);
  const runB = loadRun(b);
  if (!runA || !runB) return res.status(404).json({ error: 'Run not found' });
  const failedA = new Set(runA.scenarios.filter((s) => s.status === 'failed').map((s) => s.name));
  const failedB = new Set(runB.scenarios.filter((s) => s.status === 'failed').map((s) => s.name));
  res.json({
    runA: enrichRun(runA),
    runB: enrichRun(runB),
    newFailures: [...failedB].filter((n) => !failedA.has(n)),
    fixedFailures: [...failedA].filter((n) => !failedB.has(n)),
    durationDeltaMs: runB.durationMs - runA.durationMs,
    passRateDelta: pct(runB) - pct(runA),
  });
});

function pct(r: { passCount: number; failCount: number; skipCount: number }) {
  const t = r.passCount + r.failCount + r.skipCount;
  return t ? (r.passCount / t) * 100 : 0;
}

function enrichRun(manifest: NonNullable<ReturnType<typeof loadRun>>) {
  const { flakyRate } = analyticsForRuns([manifest]);
  const health = buildDashboardStats([manifest], flakyRate).health;
  return { ...manifest, health, metadata: manifest.metadata };
}

app.get('/api/runs/:runId', (req, res) => {
  const run = loadRun(req.params.runId);
  if (!run) return res.status(404).json({ error: 'Run not found' });
  res.json(enrichRun(run));
});

app.get('/api/runs/:runId/scenarios/:scenarioId', (req, res) => {
  const detail = loadScenario(req.params.runId, req.params.scenarioId);
  if (!detail) return res.status(404).json({ error: 'Scenario not found' });
  res.json(enrichScenarioDetail(detail));
});

app.get('/api/logs', (_req, res) => {
  const lines = parseLogTail(300);
  res.json(
    lines.map((l) => ({
      level: (['INFO', 'WARN', 'ERROR', 'DEBUG'].includes(l.level) ? l.level : 'INFO') as
        | 'INFO'
        | 'WARN'
        | 'ERROR'
        | 'DEBUG',
      message: l.message,
      timestamp: l.timestamp,
    })),
  );
});

app.get('/api/artifacts', (req, res) => {
  const type = req.query.type ? String(req.query.type) : undefined;
  res.json(listAllArtifacts(type));
});

app.get('/api/scenarios', (req, res) => {
  const runs = applyFilters(loadRunIndex(), req.query as Record<string, string>);
  const scenarios = runs.flatMap((r) => {
    const full = loadRun(r.id);
    return full?.scenarios ?? [];
  });
  res.json(scenarios);
});

app.get('/api/analytics', (req, res) => {
  const runs = applyFilters(loadRunIndex(), req.query as Record<string, string>);
  const heatmap = loadHeatmap();
  const { failureCategories, topFailedScenarios, topFailedModules } = analyticsForRuns(runs);
  res.json({
    executionTrend: runs.map((r) => ({
      date: new Date(r.startedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      runs: 1,
      passed: r.passCount,
      failed: r.failCount,
    })),
    passRate: runs.map((r) => ({
      date: new Date(r.startedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      rate: pct(r),
    })),
    failureTrend: runs.map((r) => ({
      date: new Date(r.startedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      count: r.failCount,
    })),
    executionTime: runs.map((r) => ({
      date: new Date(r.startedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      avgMs: r.durationMs,
    })),
    topFailedModules,
    topFailedScenarios,
    browserUsage: aggregateField(runs, 'browser'),
    environmentUsage: aggregateField(runs, 'environment'),
    failureCategories,
    heatmap,
  });
});

function aggregateField(runs: Array<Record<string, string>>, field: string) {
  const map = new Map<string, number>();
  runs.forEach((r) => map.set(r[field], (map.get(r[field]) ?? 0) + 1));
  return [...map.entries()].map(([name, value]) => ({ name, value }));
}

app.get('/api/execution-tree', (_req, res) => {
  const runs = loadRunIndex().slice(0, 5);
  res.json({
    id: 'project-1',
    kind: 'project',
    label: 'Automation Template',
    children: runs.map((r) => ({
      id: r.id,
      kind: 'run',
      label: r.name,
      status: r.status,
      href: `/runs/${r.id}`,
      children: (loadRun(r.id)?.scenarios ?? []).map((s) => ({
        id: s.id,
        kind: 'scenario',
        label: s.name,
        status: s.status,
        href: `/runs/${r.id}/scenarios/${s.id}`,
      })),
    })),
  });
});

app.get('/api/search', (req, res) => {
  const q = String(req.query.q ?? '').toLowerCase();
  if (!q) return res.json([]);
  const runs = loadRunIndex();
  const results = runs
    .filter((r) => r.name.toLowerCase().includes(q) || r.id.includes(q))
    .map((r) => ({ type: 'run', id: r.id, label: r.name, subtitle: r.environment, href: `/runs/${r.id}` }));
  res.json(results);
});

// --- V2: Notifications ---
app.get('/api/notifications/config', (_req, res) => {
  res.json(loadServerSettings().notifications);
});

app.put('/api/notifications/config', (req, res) => {
  const updated = saveServerSettings({ notifications: req.body });
  res.json(updated.notifications);
});

app.post('/api/notifications/test', async (_req, res) => {
  const result = await dispatchNotification({
    type: 'test',
    message: 'Test notification from Automation Control Center',
  });
  res.json(result);
});

app.get('/api/notifications/log', (_req, res) => {
  res.json(readNotificationLog());
});

// --- V2: Cloud sync ---
app.get('/api/cloud/status', (_req, res) => {
  res.json(getCloudSyncStatus());
});

app.put('/api/cloud/config', (req, res) => {
  const updated = saveServerSettings({ cloudSync: req.body });
  res.json(updated.cloudSync);
});

app.post('/api/cloud/sync', async (_req, res) => {
  const result = await runCloudSync();
  res.json(result);
});

// Notify on run completion (called by framework or dashboard)
app.post('/api/notifications/run-complete', async (req, res) => {
  const { runId, runName, status, failCount } = req.body as {
    runId?: string;
    runName?: string;
    status?: string;
    failCount?: number;
  };
  const type = failCount && failCount > 0 ? 'failure' : 'run_complete';
  const message =
    type === 'failure'
      ? `Run "${runName ?? runId}" failed with ${failCount} scenario(s)`
      : `Run "${runName ?? runId}" completed (${status ?? 'done'})`;
  const result = await dispatchNotification({ type, runId, runName, message, failedCount: failCount });
  res.json(result);
});

app.listen(PORT, () => {
  console.log(`Automation Control Center API on http://localhost:${PORT}`);
  console.log(`Serving reports from ${DASHBOARD_DIR}`);
}).on('error', (err: NodeJS.ErrnoException) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Run: npx kill-port ${PORT} then restart.`);
  } else {
    console.error(err);
  }
  process.exit(1);
});
