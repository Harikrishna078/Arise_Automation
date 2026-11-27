const baseUrl = import.meta.env.VITE_API_BASE_URL ?? '';

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${baseUrl}${path}`;
  const res = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });
  if (!res.ok) throw new Error(`API error ${res.status}: ${path}`);
  return res.json() as Promise<T>;
}


export interface ApiHealth {
  ok: boolean;
  runCount?: number;
  dashboardDir?: string;
}

export async function probeApiHealth(): Promise<ApiHealth | null> {
  try {
    const health = await apiFetch<ApiHealth>('/api/health');
    const runs = await apiFetch<unknown[]>('/api/runs');
    return { ...health, runCount: runs.length };
  } catch {
    return null;
  }
}
