import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router-dom';
import { router } from '@/router';
import { useEffect } from 'react';
import { useThemeStore } from '@/stores/theme.store';
import { checkDataSource } from '@/api';
import { useSettingsStore } from '@/stores/settings.store';
import { useFilterStore } from '@/stores/filter.store';
import { useRunNotifications } from '@/hooks/useRunNotifications';
import { resolveDateRange } from '@/utils/date-range';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 5_000, retry: 1, refetchOnWindowFocus: true },
  },
});

function ThemeInit() {
  const applyTheme = useThemeStore((s) => s.applyTheme);
  const mode = useThemeStore((s) => s.mode);

  useEffect(() => {
    applyTheme();
    if (mode === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const handler = () => applyTheme();
      mq.addEventListener('change', handler);
      return () => mq.removeEventListener('change', handler);
    }
  }, [applyTheme, mode]);

  return null;
}

function DataSourceInit() {
  const refreshIntervalSec = useSettingsStore((s) => s.refreshIntervalSec);
  useRunNotifications();

  useEffect(() => {
    const settings = useSettingsStore.getState();
    const range = resolveDateRange(settings.defaultDateRange, settings.defaultDateFrom, settings.defaultDateTo);
    const { setFilter } = useFilterStore.getState();
    setFilter('dateRange', range.preset);
    setFilter('dateFrom', range.dateFrom);
    setFilter('dateTo', range.dateTo);
    if (settings.defaultEnvironment) setFilter('environment', settings.defaultEnvironment);
    if (settings.defaultBrowser) setFilter('browser', settings.defaultBrowser);
  }, []);

  useEffect(() => {
    checkDataSource().then(() => queryClient.invalidateQueries());
    const pollMs = refreshIntervalSec > 0 ? refreshIntervalSec * 1000 : 15_000;
    const id = setInterval(() => {
      checkDataSource().then(() => queryClient.invalidateQueries());
    }, pollMs);
    return () => clearInterval(id);
  }, [refreshIntervalSec]);

  return null;
}

export function AppProviders() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeInit />
      <DataSourceInit />
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
