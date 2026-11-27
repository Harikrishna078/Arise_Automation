import { Builder, By, until, WebDriver } from 'selenium-webdriver';
import chrome from 'selenium-webdriver/chrome';
import firefox from 'selenium-webdriver/firefox';
import { ConfigManager } from '../config-manager';
import { IAutomationBackend } from './iautomation-backend';

export class SeleniumBackend implements IAutomationBackend {
  private driver?: WebDriver;
  private readonly config: ConfigManager;

  constructor(config: ConfigManager) {
    this.config = config;
  }

  async launch(): Promise<void> {
    const browser = this.config.get<string>('automation.browser', 'chrome');
    const headless = this.config.get<boolean>('automation.headless', false);
    let builder = new Builder();
    if (browser === 'firefox') {
      const opts = new firefox.Options();
      if (headless) opts.addArguments('-headless');
      builder = builder.forBrowser('firefox').setFirefoxOptions(opts);
    } else {
      const opts = new chrome.Options();
      if (headless) opts.addArguments('--headless=new');
      builder = builder.forBrowser('chrome').setChromeOptions(opts);
    }
    this.driver = await builder.build();
    await this.driver.manage().setTimeouts({
      implicit: this.config.get('timeouts.default', 30000),
      pageLoad: this.config.get('timeouts.navigation', 60000),
    });
  }

  private getDriver(): WebDriver {
    if (!this.driver) throw new Error('Selenium backend not launched');
    return this.driver;
  }

  async quit(): Promise<void> {
    await this.driver?.quit();
  }

  async navigate(url: string): Promise<void> {
    await this.getDriver().get(url);
  }

  async click(locator: string): Promise<void> {
    const el = await this.getDriver().findElement(By.css(locator));
    await el.click();
  }

  async type(locator: string, text: string): Promise<void> {
    const el = await this.getDriver().findElement(By.css(locator));
    await el.clear();
    await el.sendKeys(text);
  }

  async waitFor(locator: string, timeoutMs = 30000): Promise<void> {
    await this.getDriver().wait(until.elementLocated(By.css(locator)), timeoutMs);
  }

  async screenshot(filePath: string): Promise<void> {
    const img = await this.getDriver().takeScreenshot();
    const fs = await import('fs');
    fs.writeFileSync(filePath, img, 'base64');
  }

  async getCurrentUrl(): Promise<string> {
    return this.getDriver().getCurrentUrl();
  }

  async getTitle(): Promise<string> {
    return this.getDriver().getTitle();
  }

  async getText(locator: string): Promise<string> {
    const el = await this.getDriver().findElement(By.css(locator));
    return el.getText();
  }

  async getValue(locator: string): Promise<string> {
    const el = await this.getDriver().findElement(By.css(locator));
    return (await el.getAttribute("value")) ?? "";
  }

  async isVisible(locator: string): Promise<boolean> {
    try {
      const el = await this.getDriver().findElement(By.css(locator));
      return el.isDisplayed();
    } catch {
      return false;
    }
  }

  async uploadFile(locator: string, filePath: string): Promise<void> {
    const el = await this.getDriver().findElement(By.css(locator));
    await el.sendKeys(filePath);
  }
}
