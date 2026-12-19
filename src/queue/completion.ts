import { previousEditions } from '../data/editions';
import { approvedSeries, catalogVersion, getEpisode } from '../episodes';
import type { SessionSnapshotV3 } from '../library/types';

const steps = approvedSeries.steps;
const last = steps[steps.length - 1];
export const approvedSourceId = 'series:' + approvedSeries.id;
export const groupEndMessage = '本组已结束';

// A single play or FIFO insertion can share the series source and its cursor.
// Check the actual episode, order and active cut before accepting a group end.
export function isApprovedTail(
  queue: unknown, cursor: unknown, episodeId: unknown, revision: unknown,
) {
  return last !== undefined && cursor === steps.length - 1 && episodeId === last.episodeId && revision === last.revision &&
    Array.isArray(queue) && queue.length === steps.length &&
    steps.every((step, index) => queue[index] === step.episodeId);
}

// Validate before migration can replace a bad source, drop invalid queue keys
// or re-anchor a changed catalog at what is now the last episode.
export function matchesGroupEnd(s: Partial<Record<keyof SessionSnapshotV3, unknown>>) {
  return last !== undefined && s.sourceId === approvedSourceId &&
    s.catalogVersion === catalogVersion && s.currentTermId === last.termId &&
    isApprovedTail(s.queueTermIds, s.cursorIndex, s.episodeId, s.contentVersion) &&
    s.singleReturnSnapshot == null && Array.isArray(s.upNextIds) && s.upNextIds.length === 0 &&
    s.currentTimeSec === 0 && s.stageIndex === 0 && s.sentenceIndex === 0 &&
    s.cueId === getEpisode(last.episodeId)!.cues[0].id && s.cueOffsetSec === 0;
}

export function firstAppendedStep(s: Partial<Record<keyof SessionSnapshotV3, unknown>>) {
  const version = s.catalogVersion;
  if (s.version !== 3 || s.completed !== true || typeof version !== 'string' ||
      !/^short-\d\d$/.test(approvedSeries.id) || s.sourceId !== 'series:' + version.slice(0, 8)) return;
  const count = previousEditions.get(version);
  const queue = s.queueTermIds;
  if (!count || count >= steps.length || !Array.isArray(queue) || queue.length !== count ||
      !steps.slice(0, count).every((step, i) => queue[i] === step.episodeId)) return;
  const tail = steps[count - 1];
  if (s.cursorIndex === count - 1 && s.episodeId === tail.episodeId && s.currentTermId === tail.termId &&
      s.contentVersion === tail.revision && s.currentTimeSec === 0 && s.stageIndex === 0 &&
      s.sentenceIndex === 0 && s.cueId === getEpisode(tail.episodeId)?.cues[0].id && s.cueOffsetSec === 0 &&
      s.singleReturnSnapshot == null && Array.isArray(s.upNextIds) && s.upNextIds.length === 0) {
    return { index: count, next: steps[count] };
  }
}
