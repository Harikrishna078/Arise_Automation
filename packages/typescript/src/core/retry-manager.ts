import { ConfigManager } from './config-manager';

export class RetryManager {
  constructor(private readonly config: ConfigManager) {}

  async run<T>(fn: () => Promise<T>): Promise<T> {
    const max = this.config.get<number>('retry.maxAttempts', 2);
    const backoff = this.config.get<number>('retry.backoffMs', 1000);
    let lastError: unknown;
    for (let attempt = 1; attempt <= max; attempt++) {
      try {
        return await fn();
      } catch (err) {
        lastError = err;
        if (attempt < max) await new Promise((r) => setTimeout(r, backoff * attempt));
      }
    }
    throw lastError;
  }
}
