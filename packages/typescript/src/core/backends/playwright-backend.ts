import { chromium, firefox, webkit, Browser, BrowserContext, Page } from 'playwright';
import { ConfigManager } from '../config-manager';
import {
  sessionDir,
  videosDir,
  tracesDir,
  networkDir,
  ensureDir,
} from '../../utils/path-util';
import fs from 'fs';
import path from 'path';
import { IAutomationBackend, ScenarioArtifacts } from './iautomation-backend';
import { toPlaywrightLocator } from '../../utils/locator-util';

export class PlaywrightBackend implements IAutomationBackend {
  private browser?: Browser;
  private context?: BrowserContext;
  private page?: Page;
  private readonly config: ConfigManager;
  private readonly sessionPath: string;
  private scenarioSlug = '';
  private recordArtifacts = process.env.AUTO_RECORD_ARTIFACTS !== 'false';

  constructor(config: ConfigManager, role: string) {
    this.config = config;
    const browser = config.get<string>('automation.browser', 'chrome');
    const roleKey = role.toLowerCase();
    this.sessionPath = path.join(sessionDir(), `storage_${browser}_${roleKey}.json`);
  }

  async launch(): Promise<void> {
    if (this.browser) return;
    const browserName = this.config.get<string>('automation.browser', 'chrome');
    const headless = this.config.get<boolean>('automation.headless', false);
    const launcher =
      browserName === 'firefox' ? firefox : browserName === 'webkit' || browserName === 'safari' ? webkit : chromium;
    this.browser = await launcher.launch({ headless });
  }

  async beginScenario(scenarioSlug: string): Promise<void> {
    if (!this.browser) await this.launch();
    await this.closeContext();

    this.scenarioSlug = scenarioSlug;
    const options: { storageState?: string; recordVideo?: { dir: string }; recordHar?: { path: string; mode: 'full' } } =
      {};
    if (process.env.AUTO_FORCE_LOGIN !== 'true' && fs.existsSync(this.sessionPath)) {
      options.storageState = this.sessionPath;
    }

    if (this.recordArtifacts) {
      ensureDir(path.join(videosDir(), scenarioSlug));
      ensureDir(tracesDir());
      ensureDir(networkDir());
      options.recordVideo = { dir: path.join(videosDir(), scenarioSlug) };
      options.recordHar = { path: path.join(networkDir(), `${scenarioSlug}.har`), mode: 'full' };
    }

    this.context = await this.browser!.newContext(options);
    if (this.recordArtifacts) {
      await this.context.tracing.start({ screenshots: true, snapshots: true });
    }
    this.page = await this.context.newPage();
  }

  async endScenario(): Promise<ScenarioArtifacts> {
    const artifacts: ScenarioArtifacts = {};
    if (!this.context) return artifacts;

    const slug = this.scenarioSlug;
    if (this.recordArtifacts && slug) {
      const tracePath = path.join(tracesDir(), `${slug}.zip`);
      try {
        await this.context.tracing.stop({ path: tracePath });
        if (fs.existsSync(tracePath)) artifacts.tracePath = tracePath;
      } catch {
        /* tracing may not have started */
      }

      const harPath = path.join(networkDir(), `${slug}.har`);
      if (fs.existsSync(harPath)) artifacts.harPath = harPath;

      const videoDir = path.join(videosDir(), slug);
      if (fs.existsSync(videoDir)) {
        const webm = fs.readdirSync(videoDir).find((f) => f.endsWith('.webm'));
        if (webm) artifacts.videoPath = path.join(videoDir, webm);
      }
    }

    try {
      if (!process.env.AUTO_FORCE_LOGIN && this.context) {
        ensureDir(sessionDir());
        await this.context.storageState({ path: this.sessionPath });
      }
    } catch {
      /* optional */
    }

    await this.closeContext();
    return artifacts;
  }

  private async closeContext(): Promise<void> {
    if (this.context) {
      await this.context.close();
      this.context = undefined;
      this.page = undefined;
    }
  }

  private getPage(): Page {
    if (!this.page) throw new Error('Playwright backend not launched — call beginScenario() first');
    return this.page;
  }

  async quit(): Promise<void> {
    await this.closeContext();
    await this.browser?.close();
    this.browser = undefined;
  }

  async navigate(url: string): Promise<void> {
    await this.getPage().goto(url, { timeout: this.config.get('timeouts.navigation', 60000) });
  }

  private loc(selector: string): string {
    return toPlaywrightLocator(selector);
  }

  async click(locator: string): Promise<void> {
    await this.getPage().click(this.loc(locator));
  }

  async type(locator: string, text: string): Promise<void> {
    await this.getPage().fill(this.loc(locator), text);
  }

  async waitFor(locator: string, timeoutMs = 30000): Promise<void> {
    await this.getPage().locator(this.loc(locator)).waitFor({ state: 'visible', timeout: timeoutMs });
  }

  async screenshot(filePath: string): Promise<void> {
    await this.getPage().screenshot({ path: filePath, fullPage: true });
  }

  async getCurrentUrl(): Promise<string> {
    return this.getPage().url();
  }

  async getTitle(): Promise<string> {
    return this.getPage().title();
  }

  async getText(locator: string): Promise<string> {
    return (await this.getPage().locator(this.loc(locator)).textContent()) ?? '';
  }

  async getValue(locator: string): Promise<string> {
    return this.getPage().locator(this.loc(locator)).inputValue();
  }

  async isVisible(locator: string): Promise<boolean> {
    return this.getPage().locator(this.loc(locator)).isVisible();
  }

  async uploadFile(locator: string, filePath: string): Promise<void> {
    await this.getPage().locator(this.loc(locator)).setInputFiles(filePath);
  }

  async saveSession(): Promise<void> {
    /* persisted in endScenario */
  }

  async loadSession(): Promise<void> {
    /* applied at beginScenario via storageState */
  }
}
