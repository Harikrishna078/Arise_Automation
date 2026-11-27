import path from 'path';
import fs from 'fs';

/** Resolve paths relative to repo root (two levels up from packages/typescript). */
export function repoRoot(): string {
  return path.resolve(__dirname, '..', '..', '..', '..');
}

export function configDir(): string {
  return path.join(repoRoot(), 'config');
}

export function locatorsDir(): string {
  return path.join(repoRoot(), 'resources', 'locators');
}

export function logsDir(): string {
  return path.join(repoRoot(), 'logs');
}

export function reportsDir(): string {
  return path.join(repoRoot(), 'reports');
}

export function screenshotsDir(): string {
  return path.join(repoRoot(), 'screenshots');
}

export function videosDir(): string {
  return path.join(repoRoot(), 'videos');
}

export function tracesDir(): string {
  return path.join(repoRoot(), 'traces');
}

export function networkDir(): string {
  return path.join(repoRoot(), 'network');
}

export function sessionDir(): string {
  return path.join(repoRoot(), 'session_data');
}

export function ensureDir(dir: string): void {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}
