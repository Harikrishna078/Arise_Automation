import { ConfigManager } from '../core/config-manager';
import { DriverManager } from '../core/driver-manager';
import { getRunParameters } from '../core/config-manager';

let sharedConfig: ConfigManager | undefined;
let sharedDriver: DriverManager | undefined;

export function getSharedConfig(params: Record<string, unknown>): ConfigManager {
  if (!sharedConfig) {
    sharedConfig = new ConfigManager(getRunParameters(params));
  }
  return sharedConfig;
}

export function getSharedDriver(params: Record<string, unknown>, role: string): DriverManager {
  if (!sharedDriver) {
    sharedDriver = new DriverManager(getSharedConfig(params), role);
  }
  return sharedDriver;
}

export async function resetSharedSession(): Promise<void> {
  await sharedDriver?.stop();
  sharedDriver = undefined;
}
