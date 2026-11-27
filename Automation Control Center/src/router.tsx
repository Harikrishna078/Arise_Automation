import { createBrowserRouter } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { DashboardPage } from '@/pages/Dashboard/DashboardPage';
import { RunsListPage } from '@/pages/Runs/RunsListPage';
import { RunDetailPage } from '@/pages/Runs/RunDetailPage';
import { CompareRunsPage } from '@/pages/Runs/CompareRunsPage';
import { ScenariosListPage } from '@/pages/Scenario/ScenariosListPage';
import { ScenarioDetailPage } from '@/pages/Scenario/ScenarioDetailPage';
import { ExplorerPage } from '@/pages/Explorer/ExplorerPage';
import { AnalyticsPage } from '@/pages/Analytics/AnalyticsPage';
import { SettingsPage } from '@/pages/Settings/SettingsPage';
import { VideosPage } from '@/pages/Videos/VideosPage';
import { ScreenshotsPage } from '@/pages/Screenshots/ScreenshotsPage';
import { LogsPage } from '@/pages/Logs/LogsPage';
import { NetworkPage } from '@/pages/Network/NetworkPage';
import { DownloadsPage } from '@/pages/Downloads/DownloadsPage';

function guard(element: React.ReactNode) {
  return <ProtectedRoute>{element}</ProtectedRoute>;
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'runs', element: guard(<RunsListPage />) },
      { path: 'runs/compare', element: guard(<CompareRunsPage />) },
      { path: 'runs/:runId', element: guard(<RunDetailPage />) },
      { path: 'runs/:runId/scenarios/:scenarioId', element: guard(<ScenarioDetailPage />) },
      { path: 'scenarios', element: guard(<ScenariosListPage />) },
      { path: 'explorer', element: guard(<ExplorerPage />) },
      { path: 'videos', element: guard(<VideosPage />) },
      { path: 'screenshots', element: guard(<ScreenshotsPage />) },
      { path: 'logs', element: guard(<LogsPage />) },
      { path: 'network', element: guard(<NetworkPage />) },
      { path: 'downloads', element: guard(<DownloadsPage />) },
      { path: 'analytics', element: guard(<AnalyticsPage />) },
      { path: 'settings', element: guard(<SettingsPage />) },
    ],
  },
]);

