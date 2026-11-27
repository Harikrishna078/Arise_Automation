/** Dashboard JSON contracts — keep in sync with Automation Control Center/src/types */

export type DashboardStatus = 'passed' | 'failed' | 'skipped' | 'running' | 'pending' | 'mixed';

export interface DashboardScenarioSummary {
  id: string;
  runId: string;
  name: string;
  feature: string;
  status: DashboardStatus;
  durationMs: number;
}

export interface DashboardStep {
  id: string;
  name: string;
  status: DashboardStatus;
  durationMs: number;
  timestamp: string;
  hasScreenshot: boolean;
  retryCount: number;
  errorMessage?: string;
  keyword?: string;
}

export interface DashboardScenarioDetail extends DashboardScenarioSummary {
  startedAt: string;
  finishedAt: string;
  browser: string;
  framework: string;
  language: string;
  environment: string;
  backend: string;
  failureReason?: string;
  expectedResult?: string;
  actualResult?: string;
  currentUrl?: string;
  screenshotPath?: string;
  videoPath?: string;
  tracePath?: string;
  harPath?: string;
  steps: DashboardStep[];
  tags: string[];
}

export interface DashboardTimelineEvent {
  id: string;
  label: string;
  timestamp: string;
  status: DashboardStatus;
}

export interface DashboardExecutionMetadata {
  machine: string;
  cpu: string;
  memory: string;
  resolution: string;
  browserVersion: string;
  frameworkVersion: string;
  templateVersion: string;
  gitBranch: string;
  gitCommit: string;
}

export interface DashboardRunManifest {
  id: string;
  name: string;
  status: DashboardStatus;
  startedAt: string;
  finishedAt: string;
  durationMs: number;
  framework: string;
  language: string;
  backend: string;
  browser: string;
  environment: string;
  passCount: number;
  failCount: number;
  skipCount: number;
  tags: string[];
  executionMode: 'sequential' | 'parallel';
  scenarios: DashboardScenarioSummary[];
  metadata: DashboardExecutionMetadata;
  timeline: DashboardTimelineEvent[];
}

export interface DashboardRunIndexEntry {
  id: string;
  name: string;
  status: DashboardStatus;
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
}

export interface DashboardLiveStatus {
  runId: string;
  runName: string;
  status: 'running';
  currentScenario: string;
  currentStep?: string;
  startedAt: string;
  browser: string;
  environment: string;
  progress: { completed: number; total: number };
}

export interface DashboardHeatmapCell {
  day: number;
  hour: number;
  count: number;
  failed: number;
}
