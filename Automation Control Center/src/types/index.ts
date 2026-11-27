export type TestStatus = 'passed' | 'failed' | 'skipped' | 'running' | 'pending' | 'mixed';

export type FailureCategory = 'timeout' | 'locator' | 'assertion' | 'api' | 'environment' | 'other';
export type FailureStability = 'consistent' | 'flaky';
export type ArtifactState = 'available' | 'missing';

export interface ArtifactAvailability {
  video: ArtifactState;
  screenshot: ArtifactState;
  trace: ArtifactState;
  har: ArtifactState;
  logs: ArtifactState;
}

export interface FailureAnalysis {
  failureType: string;
  rootCause: string;
  stepFailed: string;
  possibleCategory: FailureCategory;
  firstFailedAt: string;
  retryAttempt: number;
  artifacts: ArtifactAvailability;
}

export interface ExecutionMetadata {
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

export interface ReportHealth {
  passRate: number;
  flakyRate: number;
  avgDurationMs: number;
  environmentStatus: 'healthy' | 'degraded' | 'unknown';
  artifactsComplete: boolean;
  overallScore: number;
}

export interface TestRun {
  id: string;
  name: string;
  status: TestStatus;
  startedAt: string;
  finishedAt?: string;
  durationMs: number;
  framework: string;
  language: string;
  backend: string;
  browser: string;
  environment: string;
  passCount: number;
  failCount: number;
  skipCount: number;
  tags?: string[];
  buildId?: string;
  projectId?: string;
  executionMode?: 'sequential' | 'parallel';
}

export interface TestRunDetail extends TestRun {
  scenarios: ScenarioSummary[];
  metadata: ExecutionMetadata;
  health: ReportHealth;
  timeline: TimelineEvent[];
}

export interface ScenarioSummary {
  id: string;
  runId: string;
  name: string;
  feature: string;
  status: TestStatus;
  durationMs: number;
}

export interface Step {
  id: string;
  name: string;
  status: TestStatus;
  durationMs: number;
  timestamp: string;
  hasScreenshot: boolean;
  retryCount: number;
  errorMessage?: string;
  keyword?: string;
}

export interface TimelineEvent {
  id: string;
  label: string;
  timestamp: string;
  status: TestStatus;
}

export interface LogLine {
  level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';
  message: string;
  timestamp: string;
}

export interface NetworkRequest {
  id: string;
  method: string;
  url: string;
  status: number;
  durationMs: number;
  requestBody?: string;
  responseBody?: string;
}

export interface ArtifactFile {
  id: string;
  name: string;
  path: string;
  type: 'log' | 'screenshot' | 'video' | 'trace' | 'har' | 'report';
  folder: string;
  url?: string;
}

export interface ScenarioDetail extends ScenarioSummary {
  startedAt: string;
  finishedAt: string;
  browser: string;
  framework: string;
  language: string;
  environment: string;
  failureReason?: string;
  expectedResult?: string;
  actualResult?: string;
  currentUrl?: string;
  failureAnalysis?: FailureAnalysis;
  steps: Step[];
  timeline: TimelineEvent[];
  logs: LogLine[];
  network: NetworkRequest[];
  artifacts: ArtifactFile[];
  artifactStatus: ArtifactAvailability;
  videoUrl?: string;
  screenshotUrl?: string;
  traceUrl?: string;
  harUrl?: string;
}

export interface ExecutionNode {
  id: string;
  kind: 'project' | 'build' | 'run' | 'feature' | 'scenario' | 'step';
  label: string;
  status?: TestStatus;
  href?: string;
  children?: ExecutionNode[];
}

export interface SearchResult {
  type: 'project' | 'build' | 'run' | 'feature' | 'scenario' | 'module' | 'tag' | 'browser' | 'environment' | 'exception';
  id: string;
  label: string;
  subtitle?: string;
  href: string;
}

export interface RunComparison {
  runA: TestRunDetail;
  runB: TestRunDetail;
  newFailures: string[];
  fixedFailures: string[];
  durationDeltaMs: number;
  passRateDelta: number;
}

export interface DashboardStats {
  totalRuns: number;
  passed: number;
  failed: number;
  skipped: number;
  successRate: number;
  health: ReportHealth;
  trend: { date: string; passed: number; failed: number; skipped: number }[];
  failureDistribution: { category: FailureCategory; count: number; percent: number }[];
  recentRuns: TestRun[];
}

export interface AnalyticsData {
  executionTrend: { date: string; runs: number; passed: number; failed: number }[];
  passRate: { date: string; rate: number }[];
  failureTrend: { date: string; count: number }[];
  executionTime: { date: string; avgMs: number }[];
  topFailedModules: { name: string; count: number }[];
  topFailedScenarios: { name: string; count: number }[];
  browserUsage: { name: string; value: number }[];
  environmentUsage: { name: string; value: number }[];
  failureCategories: { category: FailureCategory; stability: FailureStability; count: number }[];
  heatmap?: HeatmapCell[];
}

export interface HeatmapCell {
  day: number;
  hour: number;
  count: number;
  failed: number;
}

export interface LiveExecutionStatus {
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

export type UserRole = 'admin' | 'tester' | 'viewer';

export interface GlobalFilters {
  dateRange: string;
  dateFrom: string;
  dateTo: string;
  browser: string;
  framework: string;
  language: string;
  status: string;
  environment: string;
  tags: string;
  module: string;
  feature: string;
  runId: string;
  search: string;
}
