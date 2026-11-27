import fs from 'fs';
import yaml from 'js-yaml';
import { locatorsDir } from './path-util';

const cache = new Map<string, Record<string, string>>();

export function loadLocatorMap(name: string): Record<string, string> {
  if (cache.has(name)) return cache.get(name)!;
  const filePath = `${locatorsDir()}/${name}.yaml`;
  const raw = fs.readFileSync(filePath, 'utf8');
  const map = yaml.load(raw) as Record<string, string>;
  cache.set(name, map);
  return map;
}

export function resolveLocator(mapName: string, key: string): string {
  const map = loadLocatorMap(mapName);
  const locator = map[key];
  if (!locator) {
    throw new Error(`Locator key "${key}" not found in ${mapName}.yaml`);
  }
  return locator;
}

/** Resolve a locator and fill {placeholders}, e.g. resolveLocatorWith('arise-registration', 'optionByText', { text: 'Texas' }). */
export function resolveLocatorWith(mapName: string, key: string, vars: Record<string, string>): string {
  let locator = resolveLocator(mapName, key);
  for (const [name, value] of Object.entries(vars)) {
    locator = locator.split(`{${name}}`).join(value);
  }
  return locator;
}
