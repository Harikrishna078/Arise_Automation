import { create } from 'zustand';
import type { GlobalFilters } from '@/types';

export const defaultFilters: GlobalFilters = {
  dateRange: '7d',
  dateFrom: '',
  dateTo: '',
  browser: '',
  framework: '',
  language: '',
  status: '',
  environment: '',
  tags: '',
  module: '',
  feature: '',
  runId: '',
  search: '',
};

interface FilterState {
  filters: GlobalFilters;
  setFilter: <K extends keyof GlobalFilters>(key: K, value: GlobalFilters[K]) => void;
  clearFilters: () => void;
  activeCount: () => number;
}

export const useFilterStore = create<FilterState>((set, get) => ({
  filters: { ...defaultFilters },
  setFilter: (key, value) =>
    set((state) => ({ filters: { ...state.filters, [key]: value } })),
  clearFilters: () => set({ filters: { ...defaultFilters } }),
  activeCount: () => {
    const f = get().filters;
    return Object.entries(f).filter(([k, v]) => k !== 'dateRange' && v !== '').length;
  },
}));
