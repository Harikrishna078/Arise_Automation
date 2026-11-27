import path from 'path';
import { reportsDir } from './path-util';

export function dashboardReportsDir(): string {
  return path.join(reportsDir(), 'dashboard');
}

export function dashboardScenariosDir(runId: string): string {
  return path.join(dashboardReportsDir(), runId, 'scenarios');
}

export function dashboardRunFile(runId: string): string {
  return path.join(dashboardReportsDir(), `${runId}.json`);
}

export function dashboardIndexFile(): string {
  return path.join(dashboardReportsDir(), 'index.json');
}

export function dashboardLiveFile(): string {
  return path.join(dashboardReportsDir(), 'live.json');
}
