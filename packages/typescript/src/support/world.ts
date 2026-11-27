import { World, setWorldConstructor, IWorldOptions } from '@cucumber/cucumber';
import { ConfigManager } from '../core/config-manager';
import { DriverManager } from '../core/driver-manager';
import { IAutomationBackend } from '../core/backends/iautomation-backend';
import { getRunParameters } from '../core/config-manager';
import { Applicant } from '../utilities/applicant';

export class CustomWorld extends World {
  config!: ConfigManager;
  driverManager!: DriverManager;
  backend!: IAutomationBackend;
  role: string;
  /** The applicant a registration journey is working with (created by the Given step). */
  applicant?: Applicant;
  /** Authenticator setup key shown during account setup (used to sign in later). */
  authenticatorKey?: string;

  constructor(options: IWorldOptions) {
    super(options);
    const params = getRunParameters(options.parameters as Record<string, unknown>);
    this.role = params.role;
    this.config = new ConfigManager(params);
    this.driverManager = new DriverManager(this.config, params.role);
  }
}

setWorldConstructor(CustomWorld);
