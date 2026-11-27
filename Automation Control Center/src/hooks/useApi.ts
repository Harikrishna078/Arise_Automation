import { useQuery } from '@tanstack/react-query';

import { api } from '@/api';

import { useFilterStore } from '@/stores/filter.store';

import { useSettingsStore } from '@/stores/settings.store';



function refetchMs() {

  const sec = useSettingsStore.getState().refreshIntervalSec;

  return sec > 0 ? sec * 1000 : false;

}



export function useDashboard() {

  const filters = useFilterStore((s) => s.filters);

  return useQuery({

    queryKey: ['dashboard', filters],

    queryFn: () => api.getDashboard(filters),

    refetchInterval: refetchMs,

    staleTime: 0,

  });

}



export function useRuns() {

  const filters = useFilterStore((s) => s.filters);

  return useQuery({

    queryKey: ['runs', filters],

    queryFn: () => api.getRuns(filters),

    refetchInterval: refetchMs,

    staleTime: 0,

  });

}



export function useRun(id: string) {

  return useQuery({

    queryKey: ['runs', id],

    queryFn: () => api.getRun(id),

    enabled: !!id,

    staleTime: 0,

    refetchInterval: (query) => {

      const run = query.state.data;

      if (run?.status === 'running') return 2000;

      const sec = useSettingsStore.getState().refreshIntervalSec;

      return sec > 0 ? sec * 1000 : false;

    },

  });

}



export function useScenarios() {

  const filters = useFilterStore((s) => s.filters);

  return useQuery({

    queryKey: ['scenarios', filters],

    queryFn: () => api.getScenarios(filters),

    refetchInterval: refetchMs,

    staleTime: 0,

  });

}



export function useScenario(runId: string, scenarioId: string) {

  return useQuery({

    queryKey: ['scenario', runId, scenarioId],

    queryFn: () => api.getScenario(runId, scenarioId),

    enabled: !!runId && !!scenarioId,

    staleTime: 0,

    refetchInterval: 3000,

  });

}



export function useAnalytics() {

  const filters = useFilterStore((s) => s.filters);

  return useQuery({

    queryKey: ['analytics', filters],

    queryFn: () => api.getAnalytics(filters),

    refetchInterval: refetchMs,

    staleTime: 0,

  });

}



export function useHeatmap() {

  const filters = useFilterStore((s) => s.filters);

  return useQuery({

    queryKey: ['heatmap', filters],

    queryFn: () => api.getHeatmap(filters),

    staleTime: 0,

  });

}



export function useLive() {

  return useQuery({

    queryKey: ['live'],

    queryFn: () => api.getLive(),

    refetchInterval: 2000,

    staleTime: 0,

  });

}



export function useExecutionTree() {

  return useQuery({

    queryKey: ['execution-tree'],

    queryFn: () => api.getExecutionTree(),

    staleTime: 0,

    refetchInterval: 5000,

  });

}



export function useLogs() {

  return useQuery({

    queryKey: ['logs'],

    queryFn: () => api.getLogs(),

    staleTime: 0,

    refetchInterval: 5000,

  });

}



export function useArtifacts(type?: string) {

  return useQuery({

    queryKey: ['artifacts', type],

    queryFn: () => api.getArtifacts(type),

    staleTime: 0,

    refetchInterval: 5000,

  });

}



export function useSearch(query: string) {

  return useQuery({

    queryKey: ['search', query],

    queryFn: () => api.search(query),

    enabled: query.length >= 2,

  });

}



export function useCompareRuns(runAId: string, runBId: string) {

  return useQuery({

    queryKey: ['compare', runAId, runBId],

    queryFn: () => api.compareRuns(runAId, runBId),

    enabled: !!runAId && !!runBId,

  });

}


