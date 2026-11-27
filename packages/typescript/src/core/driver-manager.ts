import { ConfigManager } from './config-manager';
import { AutomationBackendFactory } from './backends/automation-backend-factory';
import { IAutomationBackend } from './backends/iautomation-backend';

export class DriverManager {
  private backend?: IAutomationBackend;

  constructor(
    private readonly config: ConfigManager,
    private readonly role: string,
  ) {}

  async start(): Promise<IAutomationBackend> {
    if (!this.backend) {
      this.backend = AutomationBackendFactory.create(this.config, this.role);
      await this.backend.launch();
    }
    return this.backend;
  }

  getBackend(): IAutomationBackend {
    if (!this.backend) throw new Error('Driver not started — call start() first');
    return this.backend;
  }

  async stop(): Promise<void> {
    if (this.backend?.saveSession) await this.backend.saveSession();
    await this.backend?.quit();
    this.backend = undefined;
  }
}
