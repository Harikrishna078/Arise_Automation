import fs from 'fs';
import yaml from 'js-yaml';
import path from 'path';
import { config as loadDotenv } from 'dotenv';
import { configDir, repoRoot } from '../utils/path-util';

loadDotenv({ path: path.join(repoRoot(), '.env') });

export interface RunParameters {
  env: string;
  backend: string;
  role: string;
  browser: string;
  headless: boolean;
}

export class ConfigManager {
  private readonly merged: Record<string, unknown>;

  constructor(params: RunParameters) {
    const defaultYaml = yaml.load(
      fs.readFileSync(path.join(configDir(), 'default.yaml'), 'utf8'),
    ) as Record<string, unknown>;
    const envFile = path.join(configDir(), 'environments', `${params.env}.yaml`);
    const envYaml = fs.existsSync(envFile)
      ? (yaml.load(fs.readFileSync(envFile, 'utf8')) as Record<string, unknown>)
      : {};
    this.merged = deepMerge(defaultYaml, envYaml);
    this.applyRunParameters(params);
  }

  private applyRunParameters(params: RunParameters): void {
    const automation = (this.merged.automation as Record<string, unknown>) ?? {};
    automation.backend = process.env.AUTO_BACKEND ?? params.backend ?? automation.backend;
    automation.browser = process.env.AUTO_BROWSER ?? params.browser ?? automation.browser;
    automation.headless =
      process.env.AUTO_HEADLESS !== undefined
        ? process.env.AUTO_HEADLESS === 'true'
        : params.headless ?? automation.headless;
    this.merged.automation = automation;
  }

  get<T>(keyPath: string, fallback?: T): T {
    const parts = keyPath.split('.');
    let cur: unknown = this.merged;
    for (const p of parts) {
      if (cur == null || typeof cur !== 'object') return fallback as T;
      cur = (cur as Record<string, unknown>)[p];
    }
    return (cur ?? fallback) as T;
  }

  getEnvironment(): string {
    return process.env.AUTO_ENV ?? 'dev';
  }

  getBaseUrl(): string {
    return this.get<string>('baseUrl', 'https://example.com');
  }

  getRoleCredentials(role: string): { username: string; password: string; email: string } {
    const roles = this.get<
      Record<string, { usernameKey?: string; emailKey?: string; passwordKey: string }>
    >('roles', {});
    const keys = roles[role.toLowerCase()] ?? roles[role];
    if (!keys) throw new Error(`Role "${role}" not defined in environment config`);
    const usernameKey = keys.usernameKey ?? keys.emailKey;
    const username = usernameKey ? (process.env[usernameKey] ?? '') : '';
    const password = process.env[keys.passwordKey] ?? '';
    return { username, password, email: username };
  }

  getExpectedTitle(): string {
    return this.get<string>('app.expectedTitle', 'Arise');
  }
}

function deepMerge(a: Record<string, unknown>, b: Record<string, unknown>): Record<string, unknown> {
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) {
    if (v && typeof v === 'object' && !Array.isArray(v) && typeof out[k] === 'object') {
      out[k] = deepMerge(out[k] as Record<string, unknown>, v as Record<string, unknown>);
    } else {
      out[k] = v;
    }
  }
  return out;
}

export function getRunParameters(worldParams: Record<string, unknown> = {}): RunParameters {
  return {
    env: process.env.AUTO_ENV ?? String(worldParams.env ?? 'dev'),
    backend: process.env.AUTO_BACKEND ?? String(worldParams.backend ?? 'playwright'),
    role: process.env.AUTO_ROLE ?? String(worldParams.role ?? 'user'),
    browser: process.env.AUTO_BROWSER ?? String(worldParams.browser ?? 'chrome'),
    headless:
      process.env.AUTO_HEADLESS !== undefined
        ? process.env.AUTO_HEADLESS === 'true'
        : Boolean(worldParams.headless),
  };
}
