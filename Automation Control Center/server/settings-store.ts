import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');

export interface NotificationConfig {
  email: string;
  slackWebhookUrl: string;
  notifyOnFailure: boolean;
  notifyOnRunComplete: boolean;
  browserNotifications: boolean;
}

export interface CloudSyncConfig {
  enabled: boolean;
  remotePath: string;
  lastSyncAt: string | null;
  lastSyncFileCount: number;
  lastSyncStatus: 'idle' | 'syncing' | 'success' | 'error';
  lastSyncMessage: string;
}

interface ServerSettings {
  notifications: NotificationConfig;
  cloudSync: CloudSyncConfig;
}

const DEFAULTS: ServerSettings = {
  notifications: {
    email: '',
    slackWebhookUrl: '',
    notifyOnFailure: true,
    notifyOnRunComplete: false,
    browserNotifications: true,
  },
  cloudSync: {
    enabled: false,
    remotePath: '',
    lastSyncAt: null,
    lastSyncFileCount: 0,
    lastSyncStatus: 'idle',
    lastSyncMessage: '',
  },
};

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function settingsPath() {
  return path.join(DATA_DIR, 'server-settings.json');
}

export function loadServerSettings(): ServerSettings {
  ensureDataDir();
  const raw = fs.existsSync(settingsPath())
    ? JSON.parse(fs.readFileSync(settingsPath(), 'utf8'))
    : {};
  return {
    notifications: { ...DEFAULTS.notifications, ...raw.notifications },
    cloudSync: { ...DEFAULTS.cloudSync, ...raw.cloudSync },
  };
}

export function saveServerSettings(partial: Partial<ServerSettings>): ServerSettings {
  ensureDataDir();
  const current = loadServerSettings();
  const next: ServerSettings = {
    notifications: { ...current.notifications, ...partial.notifications },
    cloudSync: { ...current.cloudSync, ...partial.cloudSync },
  };
  fs.writeFileSync(settingsPath(), JSON.stringify(next, null, 2));
  return next;
}
