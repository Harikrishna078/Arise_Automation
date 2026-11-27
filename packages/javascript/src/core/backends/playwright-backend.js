const { chromium } = require('playwright');

class PlaywrightBackend {
  constructor(config) {
    this.config = config;
    this.page = null;
    this.browser = null;
  }

  async launch() {
    const headless = this.config.get('automation.headless', false);
    this.browser = await chromium.launch({ headless });
    const ctx = await this.browser.newContext();
    this.page = await ctx.newPage();
  }

  async quit() {
    await this.browser?.close();
  }

  async navigate(url) {
    await this.page.goto(url);
  }

  async getTitle() {
    return this.page.title();
  }

  async screenshot(path) {
    await this.page.screenshot({ path });
  }
}

module.exports = { PlaywrightBackend };
