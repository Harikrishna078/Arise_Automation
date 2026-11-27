import { useEffect, useRef } from 'react';
import { useRuns } from '@/hooks/useApi';
import { useNotificationsStore } from '@/stores/notifications.store';
import { apiFetch } from '@/api/client';

export function useRunNotifications() {
  const { data: runs = [] } = useRuns();
  const prefs = useNotificationsStore();
  const seenRunIds = useRef<Set<string>>(new Set());
  const initialized = useRef(false);

  useEffect(() => {
    if (!runs.length) return;

    if (!initialized.current) {
      runs.forEach((r) => seenRunIds.current.add(r.id));
      initialized.current = true;
      return;
    }

    const newRuns = runs.filter((r) => !seenRunIds.current.has(r.id));
    newRuns.forEach((run) => {
      seenRunIds.current.add(run.id);

      if (prefs.browserNotifications && 'Notification' in window && Notification.permission === 'granted') {
        const isFailure = run.status === 'failed' || run.failCount > 0;
        if ((isFailure && prefs.notifyOnFailure) || (!isFailure && prefs.notifyOnRunComplete)) {
          new Notification(`Run ${isFailure ? 'failed' : 'completed'}: ${run.name}`, {
            body: `Pass/Fail/Skip: ${run.passCount}/${run.failCount}/${run.skipCount}`,
            tag: run.id,
          });
        }
      }

      {
        apiFetch('/api/notifications/run-complete', {
          method: 'POST',
          body: JSON.stringify({
            runId: run.id,
            runName: run.name,
            status: run.status,
            failCount: run.failCount,
          }),
        }).catch(() => {});
      }
    });
  }, [runs, prefs.browserNotifications, prefs.notifyOnFailure, prefs.notifyOnRunComplete]);
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!('Notification' in window)) return 'denied';
  if (Notification.permission === 'granted') return 'granted';
  if (Notification.permission !== 'denied') return Notification.requestPermission();
  return Notification.permission;
}
