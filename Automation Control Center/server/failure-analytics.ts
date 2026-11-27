import { loadRun, loadScenario, type RunIndexEntry } from './report-store';

export type FailureCategory = 'timeout' | 'locator' | 'assertion' | 'api' | 'environment' | 'other';
export type FailureStability = 'consistent' | 'flaky';

export interface FailureRecord {
  scenarioName: string;
  feature: string;
  runId: string;
  reason: string;
  category: FailureCategory;
}

export function categorizeFailure(reason: string): FailureCategory {
  const r = reason.toLowerCase();
  if (r.includes('timeout') || r.includes('timed out')) return 'timeout';
  if (r.includes('not found') || r.includes('locator') || r.includes('selector') || r.includes('element'))
    return 'locator';
  if (r.includes('assert') || r.includes('expected') || r.includes('should have')) return 'assertion';
  if (r.includes('api') || r.includes('fetch') || r.includes('http') || r.includes('network error'))
    return 'api';
  if (
    r.includes('executable') ||
    r.includes('browser') ||
    r.includes('launch') ||
    r.includes('environment') ||
    r.includes('playwright install')
  )
    return 'environment';
  return 'other';
}

export function collectFailureRecords(runs: RunIndexEntry[]): FailureRecord[] {
  const records: FailureRecord[] = [];
  for (const run of runs) {
    const manifest = loadRun(run.id);
    if (!manifest) continue;
    for (const s of manifest.scenarios) {
      if (s.status !== 'failed') continue;
      const detail = loadScenario(run.id, s.id);
      const reason = detail?.failureReason ?? detail?.actualResult ?? 'Unknown failure';
      records.push({
        scenarioName: s.name,
        feature: s.feature || 'unknown',
        runId: run.id,
        reason,
        category: categorizeFailure(reason),
      });
    }
  }
  return records;
}

function scenarioStability(scenarioName: string, runs: RunIndexEntry[]): FailureStability {
  const outcomes = new Set<string>();
  for (const run of runs) {
    const manifest = loadRun(run.id);
    const scenario = manifest?.scenarios.find((s) => s.name === scenarioName);
    if (scenario) outcomes.add(scenario.status);
  }
  return outcomes.has('passed') && outcomes.has('failed') ? 'flaky' : 'consistent';
}

export function buildFailureDistribution(records: FailureRecord[]) {
  const counts = new Map<FailureCategory, number>();
  records.forEach((r) => counts.set(r.category, (counts.get(r.category) ?? 0) + 1));
  const total = records.length || 1;
  const categories: FailureCategory[] = ['timeout', 'locator', 'assertion', 'api', 'environment', 'other'];
  return categories
    .map((category) => ({
      category,
      count: counts.get(category) ?? 0,
      percent: Math.round(((counts.get(category) ?? 0) / total) * 100),
    }))
    .filter((item) => item.count > 0);
}

export function buildFailureCategories(records: FailureRecord[], runs: RunIndexEntry[]) {
  const byCategory = new Map<FailureCategory, Set<string>>();
  records.forEach((r) => {
    if (!byCategory.has(r.category)) byCategory.set(r.category, new Set());
    byCategory.get(r.category)!.add(r.scenarioName);
  });

  const result: { category: FailureCategory; stability: FailureStability; count: number }[] = [];
  for (const [category, scenarios] of byCategory) {
    let flaky = 0;
    let consistent = 0;
    scenarios.forEach((name) => {
      if (scenarioStability(name, runs) === 'flaky') flaky++;
      else consistent++;
    });
    if (consistent) result.push({ category, stability: 'consistent', count: consistent });
    if (flaky) result.push({ category, stability: 'flaky', count: flaky });
  }
  return result;
}

export function buildTopFailedScenarios(records: FailureRecord[]) {
  const counts = new Map<string, number>();
  records.forEach((r) => counts.set(r.scenarioName, (counts.get(r.scenarioName) ?? 0) + 1));
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
}

export function buildTopFailedModules(records: FailureRecord[]) {
  const counts = new Map<string, number>();
  records.forEach((r) => counts.set(r.feature, (counts.get(r.feature) ?? 0) + 1));
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
}

export function computeFlakyRate(records: FailureRecord[], runs: RunIndexEntry[]): number {
  if (!records.length) return 0;
  const unique = new Set(records.map((r) => r.scenarioName));
  let flaky = 0;
  unique.forEach((name) => {
    if (scenarioStability(name, runs) === 'flaky') flaky++;
  });
  return Math.round((flaky / unique.size) * 100);
}
