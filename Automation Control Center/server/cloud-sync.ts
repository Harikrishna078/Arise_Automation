import fs from 'fs';
import path from 'path';
import { loadServerSettings, saveServerSettings } from './settings-store';
import { LOGS_DIR, SCREENSHOTS_DIR } from './paths';

function collectArtifactFiles(): string[] {
  const files: string[] = [];
  for (const dir of [SCREENSHOTS_DIR, LOGS_DIR]) {
    if (!fs.existsSync(dir)) continue;
    for (const name of fs.readdirSync(dir)) {
      const full = path.join(dir, name);
      if (fs.statSync(full).isFile()) files.push(full);
    }
  }
  return files;
}

export async function runCloudSync() {
  const settings = loadServerSettings();
  if (!settings.cloudSync.enabled) {
    return { ok: false, message: 'Cloud sync is disabled', fileCount: 0 };
  }

  saveServerSettings({
    cloudSync: { ...settings.cloudSync, lastSyncStatus: 'syncing', lastSyncMessage: 'Sync in progress...' },
  });

  const files = collectArtifactFiles();
  const remote = settings.cloudSync.remotePath || path.join(process.cwd(), 'cloud-sync-staging');

  try {
    if (!fs.existsSync(remote)) fs.mkdirSync(remote, { recursive: true });

    let copied = 0;
    for (const file of files) {
      const dest = path.join(remote, path.basename(file));
      fs.copyFileSync(file, dest);
      copied++;
    }

    const updated = saveServerSettings({
      cloudSync: {
        ...settings.cloudSync,
        enabled: true,
        lastSyncAt: new Date().toISOString(),
        lastSyncFileCount: copied,
        lastSyncStatus: 'success',
        lastSyncMessage: `Synced ${copied} file(s) to ${remote}`,
      },
    });

    return { ok: true, message: updated.cloudSync.lastSyncMessage, fileCount: copied, remote };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    saveServerSettings({
      cloudSync: {
        ...settings.cloudSync,
        lastSyncStatus: 'error',
        lastSyncMessage: message,
      },
    });
    return { ok: false, message, fileCount: 0 };
  }
}

export function getCloudSyncStatus() {
  return loadServerSettings().cloudSync;
}
