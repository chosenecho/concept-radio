import type { HistoryRecord, PlayedRange } from './types';

export function historyKey(item: Pick<HistoryRecord, 'termId' | 'episodeId' | 'revision'>) {
  return JSON.stringify([item.termId, item.episodeId, item.revision]);
}

/** Gaps are never credited. Pause/seek locations are independent of this evidence. */
export function mergePlayedRanges(raw: unknown, duration = Infinity): PlayedRange[] {
  if (!Array.isArray(raw)) return [];
  const ranges: PlayedRange[] = [];
  for (const pair of raw) {
    if (!Array.isArray(pair) || pair.length !== 2) continue;
    const [a, b] = pair;
    if (Number.isFinite(a) && Number.isFinite(b) && a >= 0 && a < duration && b > a) {
      ranges.push([a, Math.min(duration, b)]);
    }
  }
  ranges.sort((a, b) => a[0] - b[0]);
  const merged: PlayedRange[] = [];
  for (const pair of ranges) {
    const last = merged[merged.length - 1];
    if (last && last[1] >= pair[0]) last[1] = Math.max(last[1], pair[1]);
    else merged.push(pair);
  }
  return merged;
}

export function coverage(ranges: PlayedRange[], duration: number | null) {
  return duration && duration > 0
    ? Math.min(1, ranges.reduce((sum, [a, b]) => sum + b - a, 0) / duration)
    : 0;
}
