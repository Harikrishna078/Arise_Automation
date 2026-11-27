import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useSettingsStore } from '@/stores/settings.store';
import { useThemeStore, type ThemeMode } from '@/stores/theme.store';
import { useFilterStore } from '@/stores/filter.store';
import { useAuthStore } from '@/stores/auth.store';
import { useNotificationsStore } from '@/stores/notifications.store';
import type { UserRole } from '@/types';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { DateRangePicker } from '@/components/Filters/DateRangePicker';
import { apiFetch } from '@/api/client';
import { requestNotificationPermission } from '@/hooks/useRunNotifications';
import { resolveDateRange, type DateRangePreset } from '@/utils/date-range';

const settingsSchema = z
  .object({
    artifactBasePath: z.string().min(1, 'Path is required'),
    defaultDateRange: z.enum(['today', '7d', '30d', 'custom']),
    defaultDateFrom: z.string(),
    defaultDateTo: z.string(),
    defaultEnvironment: z.string(),
    defaultBrowser: z.string(),
    refreshIntervalSec: z.number().min(0).max(300),
    cloudSyncEnabled: z.boolean(),
    cloudRemotePath: z.string(),
  })
  .refine(
    (data) => {
      if (data.defaultDateRange !== 'custom') return true;
      return !!data.defaultDateFrom && !!data.defaultDateTo && data.defaultDateFrom <= data.defaultDateTo;
    },
    { message: 'Select a valid custom date range', path: ['defaultDateTo'] },
  );

const notificationsSchema = z.object({
  email: z.string().email('Invalid email').or(z.literal('')),
  slackWebhookUrl: z.string().url('Invalid URL').or(z.literal('')),
  notifyOnFailure: z.boolean(),
  notifyOnRunComplete: z.boolean(),
  browserNotifications: z.boolean(),
});

type SettingsForm = z.infer<typeof settingsSchema>;
type NotificationsForm = z.infer<typeof notificationsSchema>;

export function SettingsPage() {
  const theme = useThemeStore();
  const settings = useSettingsStore();
  const setFilter = useFilterStore((s) => s.setFilter);
  const { role, setRole, canEdit } = useAuthStore();
  const notifications = useNotificationsStore();
  const [cloudStatus, setCloudStatus] = useState<string>('');
  const [syncing, setSyncing] = useState(false);

  const { register, handleSubmit, reset, watch, setValue, formState: { errors, isDirty } } = useForm<SettingsForm>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      artifactBasePath: settings.artifactBasePath,
      defaultDateRange: settings.defaultDateRange as SettingsForm['defaultDateRange'],
      defaultDateFrom: settings.defaultDateFrom,
      defaultDateTo: settings.defaultDateTo,
      defaultEnvironment: settings.defaultEnvironment,
      defaultBrowser: settings.defaultBrowser,
      refreshIntervalSec: settings.refreshIntervalSec,
      cloudSyncEnabled: settings.cloudSyncEnabled,
      cloudRemotePath: settings.cloudRemotePath,
    },
  });

  const notifForm = useForm<NotificationsForm>({
    resolver: zodResolver(notificationsSchema),
    defaultValues: {
      email: notifications.email,
      slackWebhookUrl: notifications.slackWebhookUrl,
      notifyOnFailure: notifications.notifyOnFailure,
      notifyOnRunComplete: notifications.notifyOnRunComplete,
      browserNotifications: notifications.browserNotifications,
    },
  });

  useEffect(() => {
    reset({
      artifactBasePath: settings.artifactBasePath,
      defaultDateRange: settings.defaultDateRange as SettingsForm['defaultDateRange'],
      defaultDateFrom: settings.defaultDateFrom,
      defaultDateTo: settings.defaultDateTo,
      defaultEnvironment: settings.defaultEnvironment,
      defaultBrowser: settings.defaultBrowser,
      refreshIntervalSec: settings.refreshIntervalSec,
      cloudSyncEnabled: settings.cloudSyncEnabled,
      cloudRemotePath: settings.cloudRemotePath,
    });
  }, [settings, reset]);

  useEffect(() => {
    apiFetch<{ lastSyncMessage?: string }>('/api/cloud/status')
      .then((s) => setCloudStatus(s.lastSyncMessage ?? ''))
      .catch(() => {});
  }, []);

  const onSubmit = async (data: SettingsForm) => {
    const resolved = resolveDateRange(data.defaultDateRange, data.defaultDateFrom, data.defaultDateTo);

    settings.setArtifactBasePath(data.artifactBasePath);
    settings.setDefaultDateRange(data.defaultDateRange);
    settings.setDefaultDateFrom(resolved.dateFrom);
    settings.setDefaultDateTo(resolved.dateTo);
    settings.setDefaultEnvironment(data.defaultEnvironment);
    settings.setDefaultBrowser(data.defaultBrowser);
    settings.setRefreshIntervalSec(data.refreshIntervalSec);
    settings.setCloudSyncEnabled(data.cloudSyncEnabled);
    settings.setCloudRemotePath(data.cloudRemotePath);

    setFilter('dateRange', resolved.preset);
    setFilter('dateFrom', resolved.dateFrom);
    setFilter('dateTo', resolved.dateTo);
    if (data.defaultEnvironment) setFilter('environment', data.defaultEnvironment);
    if (data.defaultBrowser) setFilter('browser', data.defaultBrowser);

    try {
      await apiFetch('/api/cloud/config', {
        method: 'PUT',
        body: JSON.stringify({ enabled: data.cloudSyncEnabled, remotePath: data.cloudRemotePath }),
      });
    } catch {
      /* API offline */
    }
  };

  const onSaveNotifications = async (data: NotificationsForm) => {
    notifications.update(data);
    if (data.browserNotifications) await requestNotificationPermission();
    try {
      await apiFetch('/api/notifications/config', { method: 'PUT', body: JSON.stringify(data) });
    } catch {
      /* API offline */
    }
  };

  const testNotification = async () => {
    try {
      const result = await apiFetch<{ sent: string[] }>('/api/notifications/test', { method: 'POST' });
      alert(`Test sent via: ${result.sent.length ? result.sent.join(', ') : 'log only (configure email or Slack)'}`);
    } catch {
      alert('API offline — notification logged locally when server is running.');
    }
  };

  const syncCloud = async () => {
    setSyncing(true);
    try {
      const result = await apiFetch<{ ok: boolean; message: string }>('/api/cloud/sync', { method: 'POST' });
      setCloudStatus(result.message);
    } catch {
      setCloudStatus('Sync failed — ensure API server is running.');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-8">
      <h2 className="text-xl font-bold">Settings</h2>

      <section className="space-y-4">
        <h3 className="font-semibold">Theme</h3>
        <div className="flex gap-2" role="group" aria-label="Theme selection">
          {(['dark', 'light', 'system'] as ThemeMode[]).map((mode) => (
            <Button
              key={mode}
              type="button"
              variant={theme.mode === mode ? 'default' : 'outline'}
              onClick={() => theme.setMode(mode)}
              className="capitalize"
            >
              {mode}
            </Button>
          ))}
        </div>
      </section>

      {role === 'admin' && (
        <section className="space-y-2">
          <Label htmlFor="userRole">User Role (RBAC)</Label>
          <Select
            id="userRole"
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
          >
            <option value="admin">Admin — full access</option>
            <option value="tester">Tester — run & investigate</option>
            <option value="viewer">Viewer — read-only (no Settings/Analytics)</option>
          </Select>
        </section>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <section className="space-y-2">
          <Label htmlFor="artifactBasePath">Artifact Base Path</Label>
          <Input id="artifactBasePath" {...register('artifactBasePath')} disabled={!canEdit()} />
          {errors.artifactBasePath && (
            <p className="text-xs text-status-failed">{errors.artifactBasePath.message}</p>
          )}
        </section>

        <section className="space-y-2">
          <Label>Default Date Range</Label>
          <p className="text-xs text-muted-foreground">
            Filters runs on the dashboard and runs list to this date range when settings are saved.
          </p>
          <DateRangePicker
            idPrefix="settings-date"
            disabled={!canEdit()}
            value={resolveDateRange(
              watch('defaultDateRange') as DateRangePreset,
              watch('defaultDateFrom'),
              watch('defaultDateTo'),
            )}
            onChange={(next) => {
              setValue('defaultDateRange', next.preset, { shouldDirty: true });
              setValue('defaultDateFrom', next.dateFrom, { shouldDirty: true });
              setValue('defaultDateTo', next.dateTo, { shouldDirty: true });
            }}
          />
          {errors.defaultDateTo && (
            <p className="text-xs text-status-failed">{errors.defaultDateTo.message}</p>
          )}
        </section>

        <section className="space-y-4">
          <h3 className="font-semibold">Default Filters</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="defaultEnvironment">Environment</Label>
              <Input id="defaultEnvironment" placeholder="e.g. QA" {...register('defaultEnvironment')} disabled={!canEdit()} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="defaultBrowser">Browser</Label>
              <Input id="defaultBrowser" placeholder="e.g. Chrome" {...register('defaultBrowser')} disabled={!canEdit()} />
            </div>
          </div>
        </section>

        <section className="space-y-2">
          <Label htmlFor="refreshIntervalSec">Auto-refresh interval (seconds, 0 = off)</Label>
          <Input id="refreshIntervalSec" type="number" min={0} max={300} {...register('refreshIntervalSec', { valueAsNumber: true })} />
          <p className="text-xs text-muted-foreground">Polls dashboard and runs for live updates.</p>
        </section>

        <section className="space-y-3 rounded-lg border border-border p-4">
          <h3 className="font-semibold">Cloud Artifact Sync</h3>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" {...register('cloudSyncEnabled')} className="rounded" disabled={!canEdit()} />
            Enable cloud artifact sync
          </label>
          <div className="space-y-2">
            <Label htmlFor="cloudRemotePath">Remote / staging path</Label>
            <Input
              id="cloudRemotePath"
              placeholder="e.g. \\server\artifacts or /mnt/cloud"
              {...register('cloudRemotePath')}
              disabled={!canEdit()}
            />
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={syncCloud} disabled={syncing || !canEdit()}>
              {syncing ? 'Syncing…' : 'Sync now'}
            </Button>
          </div>
          {cloudStatus && <p className="text-xs text-muted-foreground">{cloudStatus}</p>}
        </section>

        {canEdit() && (
          <Button type="submit" disabled={!isDirty}>Save Settings</Button>
        )}
      </form>

      <form onSubmit={notifForm.handleSubmit(onSaveNotifications)} className="space-y-4 rounded-lg border border-border p-4">
        <h3 className="font-semibold">Notifications</h3>
        <div className="space-y-2">
          <Label htmlFor="email">Email (logged on server; SMTP in future)</Label>
          <Input id="email" type="email" {...notifForm.register('email')} disabled={!canEdit()} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="slackWebhookUrl">Slack webhook URL</Label>
          <Input id="slackWebhookUrl" {...notifForm.register('slackWebhookUrl')} disabled={!canEdit()} placeholder="https://hooks.slack.com/..." />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" {...notifForm.register('notifyOnFailure')} disabled={!canEdit()} />
          Notify on run failure
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" {...notifForm.register('notifyOnRunComplete')} disabled={!canEdit()} />
          Notify on run complete
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" {...notifForm.register('browserNotifications')} disabled={!canEdit()} />
          Browser desktop notifications
        </label>
        {canEdit() && (
          <div className="flex gap-2">
            <Button type="submit" disabled={!notifForm.formState.isDirty}>Save Notifications</Button>
            <Button type="button" variant="outline" onClick={testNotification}>Send test</Button>
          </div>
        )}
      </form>
    </div>
  );
}
