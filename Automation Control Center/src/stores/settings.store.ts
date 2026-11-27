import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { presetToDateRange } from '@/utils/date-range';

const defaultRange = presetToDateRange('7d');

interface SettingsState {
  artifactBasePath: string;
  defaultDateRange: string;
  defaultDateFrom: string;
  defaultDateTo: string;
  defaultEnvironment: string;
  defaultBrowser: string;
  refreshIntervalSec: number;
  cloudSyncEnabled: boolean;
  cloudRemotePath: string;
  setArtifactBasePath: (path: string) => void;
  setDefaultDateRange: (range: string) => void;
  setDefaultDateFrom: (date: string) => void;
  setDefaultDateTo: (date: string) => void;
  setDefaultEnvironment: (env: string) => void;
  setDefaultBrowser: (browser: string) => void;
  setRefreshIntervalSec: (sec: number) => void;
  setCloudSyncEnabled: (enabled: boolean) => void;
  setCloudRemotePath: (path: string) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      artifactBasePath: '../reports',
      defaultDateRange: '7d',
      defaultDateFrom: defaultRange.dateFrom,
      defaultDateTo: defaultRange.dateTo,
      defaultEnvironment: '',
      defaultBrowser: '',
      refreshIntervalSec: 15,
      cloudSyncEnabled: false,
      cloudRemotePath: '',
      setArtifactBasePath: (artifactBasePath) => set({ artifactBasePath }),
      setDefaultDateRange: (defaultDateRange) => set({ defaultDateRange }),
      setDefaultDateFrom: (defaultDateFrom) => set({ defaultDateFrom }),
      setDefaultDateTo: (defaultDateTo) => set({ defaultDateTo }),
      setDefaultEnvironment: (defaultEnvironment) => set({ defaultEnvironment }),
      setDefaultBrowser: (defaultBrowser) => set({ defaultBrowser }),
      setRefreshIntervalSec: (refreshIntervalSec) => set({ refreshIntervalSec }),
      setCloudSyncEnabled: (cloudSyncEnabled) => set({ cloudSyncEnabled }),
      setCloudRemotePath: (cloudRemotePath) => set({ cloudRemotePath }),
    }),
    { name: 'acc-settings' },
  ),
);
