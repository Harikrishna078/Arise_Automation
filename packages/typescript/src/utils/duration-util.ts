import type { Duration } from '@cucumber/messages';

function durationToMs(d: Duration): number {
  const sec = Number(d.seconds ?? 0);
  const nanos = Number(d.nanos ?? 0);
  return sec * 1000 + Math.round(nanos / 1_000_000);
}

/** Convert Cucumber result.duration (Duration object or legacy nanoseconds) to ms */
export function cucumberDurationToMs(duration: unknown): number {
  if (!duration) return 0;
  if (typeof duration === 'number') {
    return duration > 1_000_000 ? Math.round(duration / 1_000_000) : Math.round(duration);
  }
  if (typeof duration === 'object' && duration !== null && ('seconds' in duration || 'nanos' in duration)) {
    return durationToMs(duration as Duration);
  }
  return 0;
}

export function msBetween(startedAt: string, finishedAt: string): number {
  if (!startedAt || !finishedAt) return 0;
  const ms = new Date(finishedAt).getTime() - new Date(startedAt).getTime();
  return ms > 0 ? ms : 0;
}
