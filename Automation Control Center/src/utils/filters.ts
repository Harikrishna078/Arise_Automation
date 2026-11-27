import type { GlobalFilters, TestRun } from '@/types';
import { dateRangeFromFilters, isRunInDateRange } from '@/utils/date-range';

type Filterable = Partial<
  Pick<TestRun, 'browser' | 'environment' | 'status' | 'framework' | 'language' | 'id' | 'name' | 'tags' | 'startedAt'>
>;

export function applyRunFilters<T extends Filterable>(items: T[], filters?: GlobalFilters): T[] {
  if (!filters) return items;
  const { dateFrom, dateTo } = dateRangeFromFilters(filters);
  return items.filter((item) => {
    if (dateFrom || dateTo) {
      if (!item.startedAt || !isRunInDateRange(item.startedAt, dateFrom, dateTo)) return false;
    }
    if (filters.browser && item.browser !== filters.browser) return false;
    if (filters.environment && item.environment !== filters.environment) return false;
    if (filters.status && item.status !== filters.status) return false;
    if (filters.framework && item.framework !== filters.framework) return false;
    if (filters.language && item.language !== filters.language) return false;
    if (filters.runId && item.id !== filters.runId) return false;
    if (filters.tags && !item.tags?.some((t) => t.includes(filters.tags.replace('@', '')))) return false;
    if (filters.search) {
      const q = filters.search.toLowerCase();
      const haystack = [item.name, item.id, item.browser, item.environment].filter(Boolean).join(' ').toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export const FILTER_OPTIONS = {
  dateRange: [
    { value: 'today', label: 'Today' },
    { value: '7d', label: 'Last 7 days' },
    { value: '30d', label: 'Last 30 days' },
    { value: 'custom', label: 'Custom' },
  ],
  browser: ['', 'Chrome', 'Firefox', 'Edge'],
  framework: ['', 'Cucumber', 'Behave', 'JUnit'],
  language: ['', 'TypeScript', 'Python', 'Java', 'Ruby', 'JavaScript'],
  status: ['', 'passed', 'failed', 'skipped', 'running'],
  environment: ['', 'Dev', 'QA', 'Staging', 'Prod'],
} as const;
