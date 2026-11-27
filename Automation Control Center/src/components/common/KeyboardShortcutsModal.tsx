import { useEffect, useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { Button } from '@/components/ui/button';

const SHORTCUTS = [
  { keys: '?', description: 'Open keyboard shortcuts' },
  { keys: 'G then D', description: 'Go to Dashboard' },
  { keys: 'G then R', description: 'Go to Test Runs' },
  { keys: 'G then A', description: 'Go to Analytics' },
  { keys: 'G then S', description: 'Go to Settings' },
  { keys: 'Esc', description: 'Close modal / clear search' },
];

export function KeyboardShortcutsModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '?' && !e.ctrlKey && !e.metaKey) {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-label="Keyboard shortcuts">
      <div className="w-full max-w-md rounded-lg border border-border bg-card p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Keyboard Shortcuts</h2>
          <Button type="button" variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label="Close">
            <XMarkIcon className="h-5 w-5" />
          </Button>
        </div>
        <ul className="space-y-2">
          {SHORTCUTS.map((s) => (
            <li key={s.keys} className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{s.description}</span>
              <kbd className="rounded border border-border bg-muted px-2 py-0.5 font-mono text-xs">{s.keys}</kbd>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function useNavigationShortcuts() {
  useEffect(() => {
    let pending = '';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'g') {
        pending = 'g';
        return;
      }
      if (pending === 'g') {
        const routes: Record<string, string> = { d: '/', r: '/runs', a: '/analytics', s: '/settings' };
        if (routes[e.key]) {
          window.location.href = routes[e.key];
        }
        pending = '';
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}
