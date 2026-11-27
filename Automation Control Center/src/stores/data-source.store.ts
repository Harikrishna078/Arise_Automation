import { create } from 'zustand';

export type DataSourceMode = 'live' | 'mock' | 'offline';

interface DataSourceState {
  mode: DataSourceMode;
  runCount: number;
  lastChecked: string | null;
  setMode: (mode: DataSourceMode, runCount?: number) => void;
}

export const useDataSourceStore = create<DataSourceState>((set) => ({
  mode: 'offline',
  runCount: 0,
  lastChecked: null,
  setMode: (mode, runCount = 0) =>
    set({ mode, runCount, lastChecked: new Date().toISOString() }),
}));
