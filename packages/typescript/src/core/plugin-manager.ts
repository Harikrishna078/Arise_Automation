export interface IPlugin {
  name: string;
  onInit?(): Promise<void> | void;
  beforeScenario?(ctx: Record<string, unknown>): Promise<void> | void;
  afterScenario?(ctx: Record<string, unknown>): Promise<void> | void;
  onFailure?(ctx: Record<string, unknown>): Promise<void> | void;
  onShutdown?(): Promise<void> | void;
}

export class NoOpAuthPlugin implements IPlugin {
  name = 'NoOpAuthPlugin';
}

export class PluginManager {
  private readonly plugins: IPlugin[] = [];

  register(plugin: IPlugin): void {
    this.plugins.push(plugin);
  }

  async initAll(): Promise<void> {
    for (const p of this.plugins) await p.onInit?.();
  }

  async beforeScenario(ctx: Record<string, unknown>): Promise<void> {
    for (const p of this.plugins) await p.beforeScenario?.(ctx);
  }

  async afterScenario(ctx: Record<string, unknown>): Promise<void> {
    for (const p of this.plugins) await p.afterScenario?.(ctx);
  }

  async onFailure(ctx: Record<string, unknown>): Promise<void> {
    for (const p of this.plugins) await p.onFailure?.(ctx);
  }

  async shutdownAll(): Promise<void> {
    for (const p of this.plugins) await p.onShutdown?.();
  }
}

export const pluginManager = new PluginManager();
