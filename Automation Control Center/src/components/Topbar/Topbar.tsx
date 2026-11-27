import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MagnifyingGlassIcon, Cog6ToothIcon, UserCircleIcon } from '@heroicons/react/24/outline';
import { useSearch } from '@/hooks/useApi';
import { useFilterStore } from '@/stores/filter.store';
import { cn } from '@/utils/cn';
import { DataSourceBadge } from '@/components/common/DataSourceBadge';
import { RefreshButton } from '@/components/common/RefreshButton';

export function Topbar() {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const { data: results = [] } = useSearch(query);
  const setFilter = useFilterStore((s) => s.setFilter);

  const handleSearch = (value: string) => {
    setQuery(value);
    setFilter('search', value);
    setOpen(value.length >= 2);
  };

  return (
    <header className="sticky top-0 z-30 flex h-[var(--topbar-height)] items-center justify-between border-b border-border bg-card/95 px-4 backdrop-blur sm:px-6">
      <h1 className="hidden text-sm font-semibold sm:block lg:ml-0 ml-12">
        Automation Control Center
      </h1>

      <div className="relative mx-4 flex-1 max-w-xl">
        <MagnifyingGlassIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          placeholder="Search runs, scenarios, exceptions..."
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          onFocus={() => query.length >= 2 && setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 200)}
          className="w-full rounded-md border border-border bg-background py-2 pl-9 pr-3 text-sm"
        />
        {open && results.length > 0 && (
          <div className="absolute top-full mt-1 w-full rounded-md border border-border bg-card shadow-lg">
            {results.map((r) => (
              <Link
                key={r.id}
                to={r.href}
                className="block px-4 py-2 text-sm hover:bg-muted"
                onClick={() => setOpen(false)}
              >
                <span className="text-xs uppercase text-muted-foreground">{r.type}</span>
                <p className="font-medium">{r.label}</p>
                {r.subtitle && <p className="text-xs text-muted-foreground">{r.subtitle}</p>}
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <DataSourceBadge />
        <RefreshButton />
        <Link
          to="/settings"
          className={cn(
            'inline-flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-sm hover:bg-muted',
          )}
        >
          <Cog6ToothIcon className="h-4 w-4" />
          <span className="hidden sm:inline">Settings</span>
        </Link>
        <button type="button" className="rounded-full p-1 hover:bg-muted" aria-label="User">
          <UserCircleIcon className="h-7 w-7 text-muted-foreground" />
        </button>
      </div>
    </header>
  );
}
