import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** Repo root: Automation Control Center -> Automation_Templete */
export const REPO_ROOT = path.resolve(__dirname, '..', '..');
export const DASHBOARD_DIR = path.join(REPO_ROOT, 'reports', 'dashboard');
export const LOGS_DIR = path.join(REPO_ROOT, 'logs');
export const SCREENSHOTS_DIR = path.join(REPO_ROOT, 'screenshots');
export const VIDEOS_DIR = path.join(REPO_ROOT, 'videos');
export const TRACES_DIR = path.join(REPO_ROOT, 'traces');
export const NETWORK_DIR = path.join(REPO_ROOT, 'network');
export const PORT = Number(process.env.ACC_API_PORT ?? 3001);
