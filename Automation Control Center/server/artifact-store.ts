import fs from 'fs';
import path from 'path';
import {
  LOGS_DIR,
  SCREENSHOTS_DIR,
  VIDEOS_DIR,
  TRACES_DIR,
  NETWORK_DIR,
} from './paths';
import { artifactUrl } from './scenario-enricher';

export interface ArtifactListing {
  id: string;
  name: string;
  path: string;
  type: 'screenshot' | 'video' | 'trace' | 'har' | 'log';
  folder: string;
  url?: string;
  modifiedAt: string;
}

function walkFiles(dir: string, type: ArtifactListing['type'], folder: string): ArtifactListing[] {
  if (!fs.existsSync(dir)) return [];
  const results: ArtifactListing[] = [];

  const visit = (current: string) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        visit(full);
        continue;
      }
      const stat = fs.statSync(full);
      results.push({
        id: `${type}-${full.replace(/[/\\:]/g, '_')}`,
        name: entry.name,
        path: full,
        type,
        folder,
        url: artifactUrl(full),
        modifiedAt: stat.mtime.toISOString(),
      });
    }
  };

  visit(dir);
  return results.sort((a, b) => b.modifiedAt.localeCompare(a.modifiedAt));
}

export function listAllArtifacts(type?: string): ArtifactListing[] {
  const all = [
    ...walkFiles(SCREENSHOTS_DIR, 'screenshot', 'Screenshots'),
    ...walkFiles(VIDEOS_DIR, 'video', 'Videos'),
    ...walkFiles(TRACES_DIR, 'trace', 'Trace'),
    ...walkFiles(NETWORK_DIR, 'har', 'Network'),
    ...walkFiles(LOGS_DIR, 'log', 'Logs'),
  ];
  if (!type) return all;
  return all.filter((a) => a.type === type);
}
