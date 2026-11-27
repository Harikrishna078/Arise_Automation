import { IAutomationBackend } from '../core/backends/iautomation-backend';
import { RegistrationPage } from '../pages/registration-page';
import { PortalPage } from '../pages/portal-page';
import { MsaPage } from '../pages/msa-page';
import { AssessmentPage } from '../pages/assessment-page';
import { ConfigManager } from '../core/config-manager';

export class PageFactory {
  static getRegistrationPage(backend: IAutomationBackend): RegistrationPage {
    return new RegistrationPage(backend);
  }

  static getPortalPage(backend: IAutomationBackend): PortalPage {
    return new PortalPage(backend);
  }

  static getMsaPage(backend: IAutomationBackend): MsaPage {
    return new MsaPage(backend);
  }

  static getAssessmentPage(backend: IAutomationBackend): AssessmentPage {
    return new AssessmentPage(backend);
  }

  static getPage(name: string, backend: IAutomationBackend, config: ConfigManager): BasePageActions {
    const normalized = name.trim();
    if (normalized.toLowerCase() === 'home' || normalized.toLowerCase() === 'dashboard') {
      return new BasePageActions(backend, config);
    }
    return new BasePageActions(backend, config);
  }
}

class BasePageActions {
  constructor(
    private readonly backend: IAutomationBackend,
    private readonly config: ConfigManager,
  ) {}

  async openApp(): Promise<void> {
    await this.backend.navigate(this.config.getBaseUrl());
  }

  async loginAs(_role: string): Promise<void> {
    throw new Error('Arise login flow not implemented yet: add an Arise LoginPage + locators');
  }

  async loginWith(_username: string, _password: string): Promise<void> {
    throw new Error('Arise login flow not implemented yet: add an Arise LoginPage + locators');
  }
}

export { BasePageActions };
