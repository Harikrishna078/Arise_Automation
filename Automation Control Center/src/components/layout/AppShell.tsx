import { Outlet } from 'react-router-dom';
import { Sidebar } from '@/components/Sidebar/Sidebar';
import { Topbar } from '@/components/Topbar/Topbar';
import { ActiveFiltersBar } from '@/components/Filters/FilterChips';
import { LiveMonitorBanner } from '@/components/common/LiveMonitorBanner';
import { KeyboardShortcutsModal, useNavigationShortcuts } from '@/components/common/KeyboardShortcutsModal';
import { useSidebarStore } from '@/stores/sidebar.store';
import { cn } from '@/utils/cn';

export function AppShell() {
  const collapsed = useSidebarStore((s) => s.collapsed);
  useNavigationShortcuts();

  return (
    <div className="min-h-screen bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to main content
      </a>
      <Sidebar />
      <div
        className={cn(
          'transition-all lg:pl-[var(--sidebar-width)]',
          collapsed && 'lg:pl-16',
        )}
      >
        <Topbar />
        <LiveMonitorBanner />
        <ActiveFiltersBar />
        <main id="main-content" className="p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
      <KeyboardShortcutsModal />
    </div>
  );
}
