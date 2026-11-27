import { ConfigManager } from '../config-manager';
import { PlaywrightBackend } from './playwright-backend';
import { SeleniumBackend } from './selenium-backend';
import { IAutomationBackend, BackendType } from './iautomation-backend';
import { logger } from '../logging-engine';

export class AutomationBackendFactory {
  static create(config: ConfigManager, role: string): IAutomationBackend {
    const backend = (process.env.AUTO_BACKEND ?? config.get<string>('automation.backend', 'playwright')) as BackendType;
    logger.info(`Creating automation backend: ${backend}`);
    switch (backend) {
      case 'selenium':
        return new SeleniumBackend(config);
      case 'cypress':
        logger.warning('Cypress backend: falling back to Playwright for Cucumber hooks (use JS package cypress profile for native Cypress)');
        return new PlaywrightBackend(config, role);
      case 'puppeteer':
      case 'webdriverio':
        logger.warning(`${backend} is a stub — using Playwright`);
        return new PlaywrightBackend(config, role);
      case 'playwright':
      default:
        return new PlaywrightBackend(config, role);
    }
  }
}
