import { IAutomationBackend } from '../core/backends/iautomation-backend';

export abstract class BasePage {
  constructor(protected readonly backend: IAutomationBackend) {}

  async click(locator: string): Promise<void> {
    await this.backend.click(locator);
  }

  async type(locator: string, text: string): Promise<void> {
    await this.backend.type(locator, text);
  }

  async waitFor(locator: string, timeoutMs?: number): Promise<void> {
    await this.backend.waitFor(locator, timeoutMs);
  }

  async getText(locator: string): Promise<string> {
    return this.backend.getText(locator);
  }

  async getValue(locator: string): Promise<string> {
    return this.backend.getValue(locator);
  }

  async isShown(locator: string): Promise<boolean> {
    return this.backend.isVisible(locator);
  }

  async uploadFile(locator: string, filePath: string): Promise<void> {
    await this.backend.uploadFile(locator, filePath);
  }

  /** Wait until the browser address contains `part` (for redirects between apps). */
  async waitForUrlContaining(part: string, timeoutMs = 60_000): Promise<void> {
    const deadline = Date.now() + timeoutMs;
    let url = '';
    while (Date.now() < deadline) {
      url = await this.backend.getCurrentUrl();
      if (url.includes(part)) return;
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
    throw new Error(`Expected the address to contain "${part}" within ${timeoutMs / 1000}s but it was "${url}"`);
  }

  /** Wait until the browser is actually on `host` (not just a page whose address mentions it in a parameter). */
  async waitForHost(host: string, timeoutMs = 60_000): Promise<void> {
    const deadline = Date.now() + timeoutMs;
    let url = '';
    while (Date.now() < deadline) {
      url = await this.backend.getCurrentUrl();
      try {
        if (new URL(url).host === host) return;
      } catch {
        /* not a full address yet */
      }
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
    throw new Error(`Expected the browser to be on ${host} within ${timeoutMs / 1000}s but it was on "${url}"`);
  }

  async currentUrl(): Promise<string> {
    return this.backend.getCurrentUrl();
  }
}
