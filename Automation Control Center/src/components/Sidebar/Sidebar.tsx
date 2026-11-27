import { NavLink } from 'react-router-dom';
import {
  ChartBarSquareIcon,
  PlayIcon,
  FolderIcon,
  Squares2X2Icon,
  VideoCameraIcon,
  CameraIcon,
  DocumentTextIcon,
  GlobeAltIcon,
  ArrowDownTrayIcon,
  ChartPieIcon,
  Cog6ToothIcon,
  Bars3Icon,
  XMarkIcon,
  ChevronDoubleLeftIcon,
  ChevronDoubleRightIcon,
} from '@heroicons/react/24/outline';
import { useSidebarStore } from '@/stores/sidebar.store';
import { useAuthStore, ROLE_NAV_RESTRICTIONS } from '@/stores/auth.store';
import { cn } from '@/utils/cn';
import { Button } from '@/components/ui/button';

const navItems = [
  { label: 'Dashboard', path: '/', icon: ChartBarSquareIcon },
  { label: 'Test Runs', path: '/runs', icon: PlayIcon },
  { label: 'Scenarios', path: '/scenarios', icon: FolderIcon },
  { label: 'Explorer', path: '/explorer', icon: Squares2X2Icon },
  { label: 'Videos', path: '/videos', icon: VideoCameraIcon },
  { label: 'Screenshots', path: '/screenshots', icon: CameraIcon },
  { label: 'Logs', path: '/logs', icon: DocumentTextIcon },
  { label: 'Network', path: '/network', icon: GlobeAltIcon },
  { label: 'Downloads', path: '/downloads', icon: ArrowDownTrayIcon },
  { label: 'Analytics', path: '/analytics', icon: ChartPieIcon },
  { label: 'Settings', path: '/settings', icon: Cog6ToothIcon },
];

export function Sidebar() {
  const { collapsed, mobileOpen, setMobileOpen, toggle } = useSidebarStore();
  const role = useAuthStore((s) => s.role);
  const restricted = ROLE_NAV_RESTRICTIONS[role];
  const visibleNav = navItems.filter((item) => !restricted.includes(item.path));

  const content = (
    <>
      <div className="flex h-14 items-center justify-between border-b border-border px-4">
        {!collapsed && (
          <span className="text-sm font-bold tracking-tight">Control Center</span>
        )}
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="hidden lg:inline-flex"
            onClick={toggle}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <ChevronDoubleRightIcon className="h-4 w-4" />
            ) : (
              <ChevronDoubleLeftIcon className="h-4 w-4" />
            )}
          </Button>
          <button
            type="button"
            className="lg:hidden"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>
      </div>
      <nav className="flex-1 space-y-0.5 p-2">
        {visibleNav.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
                isActive
                  ? 'bg-primary/15 text-primary font-medium'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                collapsed && 'justify-center px-2',
              )
            }
          >
            <Icon className="h-5 w-5 shrink-0" />
            {!collapsed && label}
          </NavLink>
        ))}
      </nav>
    </>
  );

  return (
    <>
      <button
        type="button"
        className="fixed left-4 top-3 z-50 rounded-md border border-border bg-card p-2 lg:hidden"
        onClick={() => setMobileOpen(true)}
        aria-label="Open menu"
      >
        <Bars3Icon className="h-5 w-5" />
      </button>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={cn(
          'fixed left-0 top-0 z-40 flex h-full flex-col border-r border-border bg-card transition-all',
          collapsed ? 'w-16' : 'w-[var(--sidebar-width)]',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        )}
      >
        {content}
      </aside>
    </>
  );
}
