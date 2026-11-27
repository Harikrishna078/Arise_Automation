import type { TestStatus } from '@/types';

export const STATUS_LABELS: Record<TestStatus, string> = {
  passed: 'Passed',
  failed: 'Failed',
  skipped: 'Skipped',
  running: 'Running',
  pending: 'Not Executed',
  mixed: 'Mixed',
};

export const STATUS_COLORS: Record<TestStatus, string> = {
  passed: 'text-status-passed',
  failed: 'text-status-failed',
  skipped: 'text-status-skipped',
  running: 'text-status-running',
  pending: 'text-status-pending',
  mixed: 'text-warning',
};

export const STATUS_BG: Record<TestStatus, string> = {
  passed: 'bg-status-passed/15 border-status-passed/30',
  failed: 'bg-status-failed/15 border-status-failed/30',
  skipped: 'bg-status-skipped/15 border-status-skipped/30',
  running: 'bg-status-running/15 border-status-running/30',
  pending: 'bg-status-pending/15 border-status-pending/30',
  mixed: 'bg-warning/15 border-warning/30',
};

export const FAILURE_CATEGORY_LABELS = {
  timeout: 'Timeout',
  locator: 'Locator',
  assertion: 'Assertion',
  api: 'API',
  environment: 'Environment',
  other: 'Other',
} as const;

export const NAV_ITEMS = [
  { label: 'Dashboard', path: '/', icon: 'ChartBarSquareIcon' },
  { label: 'Test Runs', path: '/runs', icon: 'PlayIcon' },
  { label: 'Scenarios', path: '/scenarios', icon: 'FolderIcon' },
  { label: 'Explorer', path: '/explorer', icon: 'Squares2X2Icon' },
  { label: 'Videos', path: '/videos', icon: 'VideoCameraIcon' },
  { label: 'Screenshots', path: '/screenshots', icon: 'CameraIcon' },
  { label: 'Logs', path: '/logs', icon: 'DocumentTextIcon' },
  { label: 'Network', path: '/network', icon: 'GlobeAltIcon' },
  { label: 'Downloads', path: '/downloads', icon: 'ArrowDownTrayIcon' },
  { label: 'Analytics', path: '/analytics', icon: 'ChartPieIcon' },
  { label: 'Settings', path: '/settings', icon: 'Cog6ToothIcon' },
] as const;
