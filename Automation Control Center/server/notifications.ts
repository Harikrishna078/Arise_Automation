import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { loadServerSettings } from './settings-store';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOG_PATH = path.join(__dirname, 'data', 'notifications.log');

function appendLog(line: string) {
  const dir = path.dirname(LOG_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.appendFileSync(LOG_PATH, `${new Date().toISOString()} ${line}\n`);
}

export interface NotificationPayload {
  type: 'failure' | 'run_complete' | 'test';
  runId?: string;
  runName?: string;
  message: string;
  failedCount?: number;
}

export async function dispatchNotification(payload: NotificationPayload): Promise<{ sent: string[] }> {
  const config = loadServerSettings().notifications;
  const sent: string[] = [];

  if (payload.type === 'failure' && !config.notifyOnFailure) return { sent };
  if (payload.type === 'run_complete' && !config.notifyOnRunComplete) return { sent };

  appendLog(`[${payload.type}] ${payload.message}`);

  if (config.email) {
    appendLog(`EMAIL -> ${config.email}: ${payload.message}`);
    sent.push('email');
  }

  if (config.slackWebhookUrl) {
    try {
      await fetch(config.slackWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: `[Automation] ${payload.message}`,
        }),
      });
      sent.push('slack');
      appendLog(`SLACK -> sent`);
    } catch (err) {
      appendLog(`SLACK -> failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  return { sent };
}

export function readNotificationLog(maxLines = 50): string[] {
  if (!fs.existsSync(LOG_PATH)) return [];
  return fs.readFileSync(LOG_PATH, 'utf8').split('\n').filter(Boolean).slice(-maxLines);
}
