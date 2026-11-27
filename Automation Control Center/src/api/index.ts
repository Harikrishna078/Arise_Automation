import type { GlobalFilters, RunComparison, AnalyticsData, DashboardStats, ExecutionNode, ScenarioDetail, ScenarioSummary, SearchResult, TestRun, TestRunDetail, LiveExecutionStatus, HeatmapCell } from '@/types';
import { apiFetch, probeApiHealth } from './client';
import { useDataSourceStore } from '@/stores/data-source.store';

export interface DashboardApi {
  getDashboard(filters?: GlobalFilters): Promise<DashboardStats>;
  getRuns(filters?: GlobalFilters): Promise<TestRun[]>;
  getRun(id: string): Promise<TestRunDetail>;
  getScenarios(filters?: GlobalFilters): Promise<ScenarioSummary[]>;
  getScenario(runId: string, scenarioId: string): Promise<ScenarioDetail>;
  getAnalytics(filters?: GlobalFilters): Promise<AnalyticsData>;
  getExecutionTree(): Promise<ExecutionNode>;
  search(query: string): Promise<SearchResult[]>;
  compareRuns(runAId: string, runBId: string): Promise<RunComparison>;
  getLive(): Promise<LiveExecutionStatus | null>;
  getHeatmap(filters?: GlobalFilters): Promise<HeatmapCell[]>;
  getLogs(): Promise<import('@/types').LogLine[]>;
  getArtifacts(type?: string): Promise<import('@/types').ArtifactFile[]>;
}

function qs(filters?: GlobalFilters): string {
  if (!filters) return '';
  const params = new URLSearchParams(
    Object.entries(filters).filter(([, v]) => v !== '') as [string, string][],
  );
  const s = params.toString();
  return s ? `?${s}` : '';
}

/** Live API only */
async function live<T>(realFn: () => Promise<T>): Promise<T> {
  try {
    const data = await realFn();
    useDataSourceStore.getState().setMode('live');
    return data;
  } catch (err) {
    useDataSourceStore.getState().setMode('offline');
    throw err;
  }
}

const realFetch = {
  getDashboard: (f?: GlobalFilters) => apiFetch<DashboardStats>(`/api/dashboard${qs(f)}`),
  getRuns: (f?: GlobalFilters) => apiFetch<TestRun[]>(`/api/runs${qs(f)}`),
  getRun: (id: string) => apiFetch<TestRunDetail>(`/api/runs/${id}`),
  getScenarios: (f?: GlobalFilters) => apiFetch<ScenarioSummary[]>(`/api/scenarios${qs(f)}`),
  getScenario: (runId: string, scenarioId: string) =>
    apiFetch<ScenarioDetail>(`/api/runs/${runId}/scenarios/${scenarioId}`),
  getAnalytics: (f?: GlobalFilters) => apiFetch<AnalyticsData>(`/api/analytics${qs(f)}`),
  getExecutionTree: () => apiFetch<ExecutionNode>('/api/execution-tree'),
  search: (q: string) => apiFetch<SearchResult[]>(`/api/search?q=${encodeURIComponent(q)}`),
  compareRuns: (a: string, b: string) => apiFetch<RunComparison>(`/api/runs/compare?a=${a}&b=${b}`),
  getLive: () => apiFetch<LiveExecutionStatus | null>('/api/live'),
  getLogs: () => apiFetch<import('@/types').LogLine[]>('/api/logs'),
  getArtifacts: (type?: string) =>
    apiFetch<import('@/types').ArtifactFile[]>(`/api/artifacts${type ? `?type=${type}` : ''}`),
};

export async function checkDataSource(): Promise<void> {
  const health = await probeApiHealth();
  if (health?.ok) {
    useDataSourceStore.getState().setMode('live', health.runCount ?? 0);
  } else {
    useDataSourceStore.getState().setMode('offline');
  }
}

export const api: DashboardApi = {
  getDashboard: (f) => live(() => realFetch.getDashboard(f)),
  getRuns: (f) => live(() => realFetch.getRuns(f)),
  getRun: (id) => live(() => realFetch.getRun(id)),
  getScenarios: (f) => live(() => realFetch.getScenarios(f)),
  getScenario: (runId, scenarioId) =>
    live(() => realFetch.getScenario(runId, scenarioId)),
  getAnalytics: (f) => live(() => realFetch.getAnalytics(f)),
  getExecutionTree: () => live(() => realFetch.getExecutionTree()),
  search: (q) => live(() => realFetch.search(q)),
  compareRuns: (a, b) => live(() => realFetch.compareRuns(a, b)),
  getLive: async () => {
    try {
      const data = await realFetch.getLive();
      useDataSourceStore.getState().setMode('live');
      return data;
    } catch {
      useDataSourceStore.getState().setMode('offline');
      return null;
    }
  },
  getHeatmap: async (f) => {
    const analytics = await api.getAnalytics(f);
    return analytics.heatmap ?? [];
  },
  getLogs: () => live(() => realFetch.getLogs()),
  getArtifacts: (type) =>
    live(() => realFetch.getArtifacts(type)),
};

export type { GlobalFilters };
