const fs = require('fs');
const yaml = require('js-yaml');
const { configDir } = require('../utils/path-util');

function deepMerge(a, b) {
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) {
    if (v && typeof v === 'object' && !Array.isArray(v) && typeof out[k] === 'object') {
      out[k] = deepMerge(out[k], v);
    } else out[k] = v;
  }
  return out;
}

function getRunParameters(wp = {}) {
  return {
    env: process.env.AUTO_ENV ?? wp.env ?? 'dev',
    backend: process.env.AUTO_BACKEND ?? wp.backend ?? 'playwright',
    role: process.env.AUTO_ROLE ?? wp.role ?? 'user',
    browser: process.env.AUTO_BROWSER ?? wp.browser ?? 'chrome',
    headless: process.env.AUTO_HEADLESS !== undefined ? process.env.AUTO_HEADLESS === 'true' : Boolean(wp.headless),
  };
}

class ConfigManager {
  constructor(params) {
    const merged = yaml.load(fs.readFileSync(`${configDir()}/default.yaml`, 'utf8'));
    const envFile = `${configDir()}/environments/${params.env}.yaml`;
    const envYaml = fs.existsSync(envFile) ? yaml.load(fs.readFileSync(envFile, 'utf8')) : {};
    this.merged = deepMerge(merged, envYaml);
    const automation = this.merged.automation ?? {};
    automation.backend = process.env.AUTO_BACKEND ?? params.backend ?? automation.backend;
    automation.browser = process.env.AUTO_BROWSER ?? params.browser ?? automation.browser;
    automation.headless =
      process.env.AUTO_HEADLESS !== undefined
        ? process.env.AUTO_HEADLESS === 'true'
        : params.headless ?? automation.headless;
    this.merged.automation = automation;
  }

  get(keyPath, fallback) {
    let cur = this.merged;
    for (const p of keyPath.split('.')) {
      if (cur == null || typeof cur !== 'object') return fallback;
      cur = cur[p];
    }
    return cur ?? fallback;
  }

  getBaseUrl() {
    return this.get('baseUrl', 'https://example.com');
  }
}

module.exports = { ConfigManager, getRunParameters };
