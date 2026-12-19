import { catalogVersion, getEpisode, resolveListeningTerm, restorePosition } from '../episodes';
import type { SessionSnapshotV3 } from '../library/types';
import type { PlaybackPosition } from '../playback';
import type { TermEntry } from '../types';
import { createInitialQueueState, isValidQueueSourceId } from './queueEngine';
import type { QueueResolveContext, QueueSourceId, QueueState, ResumePoint } from './types';
import { LISTENING_SERIES } from './editorial';
import { groupEndMessage, matchesGroupEnd } from './completion';

import { revisionOf as recordingRevision } from '../playback/chapters';
export { recordingRevision };

export function resumePoint(term: TermEntry, pos: PlaybackPosition): ResumePoint {
  return {
    key: term.episode?.episodeId ?? term.id, revision: recordingRevision(term),
    stageIndex: pos.stageIndex, sentenceIndex: pos.sentenceIndex, currentTimeSec: pos.currentTimeSec,
  };
}

export function restoreQueue(ctx: QueueResolveContext, saved: SessionSnapshotV3) {
  const episode = saved.episodeId && getEpisode(saved.episodeId);
  const fallback = saved.episodeId
    ? (LISTENING_SERIES.steps.find(step => step.termId === saved.currentTermId) ?? LISTENING_SERIES.steps[0])?.episodeId
    : undefined;
  const key = episode && episode.termId === saved.currentTermId
    ? episode.episodeId : fallback ?? saved.currentTermId;
  const sourceId = isValidQueueSourceId(saved.sourceId, new Set(ctx.customPlaylists.map(p => p.id)))
    ? saved.sourceId : ('series:' + LISTENING_SERIES.id) as QueueSourceId;
  const isApproved = sourceId === 'series:' + LISTENING_SERIES.id;
  const seriesKeys = LISTENING_SERIES.steps.map(step => step.episodeId ?? step.termId);
  const queueTermIds = isApproved ? seriesKeys : saved.queueTermIds;
  // Re-anchor a changed catalog by the interrupted item, not by its old index.
  const cursorKey = saved.queueTermIds[saved.cursorIndex];
  const cursorIndex = isApproved
    ? Math.max(0, queueTermIds.indexOf(queueTermIds.includes(cursorKey) ? cursorKey : key))
    : saved.cursorIndex;
  const singleReturnSnapshot = saved.singleReturnSnapshot && isApproved
    ? { ...saved.singleReturnSnapshot, sourceId, queueTermIds, cursorIndex }
    : saved.singleReturnSnapshot;
  const state = createInitialQueueState(ctx, {
    ...saved, sourceId, queueTermIds, cursorIndex, singleReturnSnapshot, currentTermId: key,
  });
  const term = resolveListeningTerm(state.currentTermId, saved.contentVersion)
    ?? resolveListeningTerm(state.currentTermId);
  if (!term) return { state, changed: Boolean(saved.currentTermId || saved.episodeId) };
  const changed = saved.episodeId
    ? term.episode?.episodeId !== saved.episodeId || term.episode?.revision !== saved.contentVersion
    : term.recording ? term.recording.revision !== saved.contentVersion : !['1.0.0', 'base', 'v1'].includes(saved.contentVersion);
  const restored = changed ? null : restorePosition(term, saved);
  if (restored) {
    state.resumePoint = { key, revision: recordingRevision(term), ...restored };
    if (saved.completed === true && matchesGroupEnd(saved)) {
      state.exhaustedReason = 'completed';
      state.exhaustedMessage = groupEndMessage;
    }
  }
  return { state, changed: changed || Boolean(saved.cueId && !restored) };
}

export function queueSnapshot(q: QueueState, term: TermEntry, pos?: PlaybackPosition) {
  const point = q.resumePoint?.key === q.currentTermId && q.resumePoint.revision === recordingRevision(term)
    ? q.resumePoint : undefined;
  const location = pos ?? point;
  const currentTimeSec = location?.currentTimeSec ?? 0;
  const cue = term.episode?.cues.find(item => item.start <= currentTimeSec && currentTimeSec < item.end);
  const snapshot = {
    sourceId: q.sourceId, queueTermIds: q.queueTermIds, cursorIndex: q.cursorIndex,
    currentTermId: term.id, contentVersion: recordingRevision(term), catalogVersion,
    episodeId: term.episode?.episodeId, cueId: cue?.id, cueOffsetSec: cue && currentTimeSec - cue.start,
    stageIndex: location?.stageIndex ?? 0, sentenceIndex: location?.sentenceIndex ?? 0,
    currentTimeSec,
    singleReturnSnapshot: q.singleReturnSnapshot, visitedInPass: q.visitedInPass, upNextIds: q.upNextIds,
  };
  // saveSession merges patches, so a replay must explicitly clear an old end.
  const completed = q.exhaustedReason === 'completed' && q.currentTermId === snapshot.episodeId &&
    matchesGroupEnd(snapshot);
  return { ...snapshot, completed };
}
