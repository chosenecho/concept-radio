import './fixtures/install';
import { describe, expect, it, vi } from 'vitest';
import { approvedSeries, getEpisode, resolveListeningTerm } from '../../src/episodes';
import { flattenTermSentences } from '../../src/lessons/sync';
import { createDefaultSession, createLibraryController, createMemoryStorageAdapter, HISTORY_KEY,
  sanitizeSessionV3, SESSION_V3_KEY } from '../../src/library';
import { LISTENING_HISTORY_KEY } from '../../src/library/storage';
import { mergePlayedRanges } from '../../src/library/coverage';
import { advanceQueueNext, advanceQueuePrev, enqueueUpNext, getUpcomingItems, playSingleTerm, replayCurrentQueue,
  type QueueResolveContext } from '../../src/queue';
import { queueSnapshot, restoreQueue } from '../../src/queue/session';

// A newer recording, a second episode for the same concept and one optional
// episode. No real recording is synthesized or required for this unit fixture.
vi.mock('../../src/episodes/builtin', async () => {
  const { input } = await import('./fixtures/episode');
  const old = input.episodes[0];
  function make(episodeId: string, digit: string) {
    return { ...old, episodeId, revision: 'new-' + digit, sha256: digit.repeat(64),
      audioUrl: '/episodes/' + episodeId + '.' + digit.repeat(16) + '.mp3',
      cues: old.cues.map(cue => ({ ...cue, text: '没有标点' })) };
  }
  const current = make(old.episodeId, 'a');
  const second = make('test-second', 'b');
  const optional = make('test-optional', 'c');
  const select = ({ episodeId, revision }: typeof old) => ({ episodeId, revision, bridgeReason: '相邻' });
  return { input: { ...input, version: 'next', episodes: [old, current, second, optional],
    series: { ...input.series, steps: [select(current), select(second)] }, alternates: [select(optional)] } };
});

const ctx: QueueResolveContext = { starredIds: [], masteredIds: [], recentPlayedIds: [], skipMastered: false,
  canUseSpeech: false, customPlaylists: [], recordedTermIds: new Set(['elec-ohm']) };
const [first, second] = approvedSeries.steps;
const old = {
  version: 3, sourceId: 'series:daily-choices', queueTermIds: ['econ-opportunity-cost'],
  cursorIndex: 0, currentTermId: 'econ-opportunity-cost', episodeId: 'opportunity-cost',
  contentVersion: 'fixture-v1', stageIndex: 0, sentenceIndex: 0,
  cueId: 'oc-01', cueOffsetSec: 1.2, currentTimeSec: 1.2, upNextIds: [], updatedAt: 1,
};

describe('episode queue persistence', () => {
  function lastInSeries() {
    const { state } = restoreQueue(ctx, createDefaultSession());
    return advanceQueueNext(state, ctx, 'natural').state;
  }

  it('persists a natural group end through storage, restores it paused at zero and clears it on replay', () => {
    const store = createMemoryStorageAdapter();
    const lib = createLibraryController(store);
    const tail = lastInSeries();
    const term = resolveListeningTerm(second.episodeId)!;
    const end = advanceQueueNext(tail, ctx, 'natural');
    expect(end.didAdvance).toBe(false);
    expect(end.state.exhaustedReason).toBe('completed');
    lib.saveSession(queueSnapshot(end.state, term));
    const reloaded = createLibraryController(store);
    const saved = reloaded.getState().session;
    expect(saved).toMatchObject({ completed: true, episodeId: second.episodeId, currentTimeSec: 0 });
    const { state, changed } = restoreQueue(ctx, saved);
    expect(changed).toBe(false);
    expect(state).toMatchObject({ exhaustedReason: 'completed', exhaustedMessage: '本组已结束',
      cursorIndex: 1, resumePoint: { key: second.episodeId, revision: second.revision, currentTimeSec: 0 } });
    expect(getUpcomingItems(state, ctx)).toEqual([]);
    expect(queueSnapshot(state, term).completed).toBe(true);
    const replay = replayCurrentQueue(state, ctx);
    expect(replay.currentTermId).toBe(first.episodeId);
    reloaded.saveSession(queueSnapshot(replay, resolveListeningTerm(replay.currentTermId)!));
    const again = createLibraryController(store).getState().session;
    expect(again.completed).toBeUndefined();
    expect(restoreQueue(ctx, again).state.exhaustedReason).toBeNull();
  });

  it('never infers completion from a last item, a paused or interrupted clock, or manual next', () => {
    const tail = lastInSeries();
    const term = resolveListeningTerm(second.episodeId)!;
    const duration = term.episode!.duration;
    for (const currentTimeSec of [0, 1.2, duration - .01, duration]) {
      const snapshot = queueSnapshot(tail, term, {
        currentTimeSec, stageIndex: 0, sentenceIndex: 0, globalSentenceIndex: 0,
        totalSentences: term.episode!.cues.length, durationSec: duration, hasExactTiming: true,
      });
      expect(snapshot.completed).toBe(false);
      const { state } = restoreQueue(ctx, sanitizeSessionV3(snapshot));
      expect(state.exhaustedReason).toBeNull();
      if (currentTimeSec < duration) expect(state.resumePoint?.currentTimeSec).toBeCloseTo(currentTimeSec);
    }
    const skip = advanceQueueNext(tail, ctx, 'manual');
    expect(skip.didAdvance).toBe(false);
    expect(skip.state.exhaustedReason).toBeNull();
    expect(queueSnapshot(skip.state, term).completed).toBe(false);
  });

  it('rejects stale group markers before migration repairs the source, queue or position', () => {
    const end = advanceQueueNext(lastInSeries(), ctx, 'natural').state;
    const saved = { ...createDefaultSession(), ...queueSnapshot(end, resolveListeningTerm(second.episodeId)!) };
    expect(sanitizeSessionV3(saved).completed).toBe(true);
    for (const patch of [
      { completed: undefined }, { completed: 'true' }, { completed: 1 }, { version: 2 },
      { catalogVersion: 'replaced' }, { catalogVersion: undefined }, { contentVersion: 'removed' },
      { sourceId: 'invalid' }, { sourceId: 'series:retired' }, { sourceId: 'preset:stars' },
      { currentTermId: 'missing' }, { episodeId: first.episodeId }, { cursorIndex: 0 },
      { queueTermIds: [second.episodeId, first.episodeId] }, { queueTermIds: [...saved.queueTermIds, 'removed'] },
      { upNextIds: ['removed'] }, { upNextIds: ['elec-ohm'] }, { singleReturnSnapshot: {} },
      { currentTimeSec: 1 }, { cueOffsetSec: 1 }, { cueId: 'unknown' }, { stageIndex: 1 },
    ]) {
      const migrated = sanitizeSessionV3(JSON.stringify({ ...saved, ...patch }));
      expect(migrated.completed, JSON.stringify(patch)).toBeUndefined();
      expect(restoreQueue(ctx, migrated).state.exhaustedReason).not.toBe('completed');
    }
    expect(restoreQueue(ctx, { ...saved, catalogVersion: 'replaced' }).state.exhaustedReason).toBeNull();
  });

  it('does not finish the group when a single play or FIFO reaches the last episode out of order', () => {
    const { state } = restoreQueue(ctx, createDefaultSession());
    const single = playSingleTerm(state, second.episodeId, ctx);
    const fifo = advanceQueueNext(enqueueUpNext(state, second.episodeId), ctx, 'natural').state;
    for (const q of [single, fifo]) {
      const result = advanceQueueNext(q, ctx, 'natural');
      expect(result.didAdvance).toBe(false);
      expect(result.state.exhaustedReason).toBeNull();
      expect(queueSnapshot(result.state, resolveListeningTerm(second.episodeId)!).completed).toBe(false);
    }
    const detour = playSingleTerm(state, second.episodeId, ctx, state.resumePoint);
    const returned = advanceQueueNext(detour, ctx, 'natural').state;
    expect(returned.currentTermId).toBe(first.episodeId);
    expect(returned.exhaustedReason).toBeNull();
    expect(advanceQueueNext(returned, ctx, 'natural').state.exhaustedReason).toBeNull();
  });

  it('resumes the historical M1a cut and continues in the new approved order', () => {
    const store = createMemoryStorageAdapter({ [SESSION_V3_KEY]: JSON.stringify(old) });
    const saved = createLibraryController(store).getState().session;
    const { state, changed } = restoreQueue(ctx, saved);
    expect(changed).toBe(false);
    expect(state.resumePoint).toMatchObject({ key: first.episodeId, revision: old.contentVersion, currentTimeSec: 1.2 });
    expect(state.queueTermIds).toEqual([first.episodeId, second.episodeId]);
    expect(getUpcomingItems(state, ctx).map(item => item.termId)).toEqual([second.episodeId]);
    const next = advanceQueueNext(state, ctx, 'natural').state;
    expect(next.currentTermId).toBe(second.episodeId);
    expect(next.resumePoint).toBeUndefined();
    const snapshot = queueSnapshot(next, resolveListeningTerm(next.currentTermId)!);
    expect(snapshot.currentTimeSec).toBe(0);
    expect(snapshot.currentTermId).toBe(first.termId);
    expect(snapshot.episodeId).toBe(second.episodeId);
    expect(advanceQueueNext(next, ctx, 'natural').didAdvance).toBe(false);
  });

  it('never substitutes an edited episode for an old concept-only recording', () => {
    const saved = sanitizeSessionV3({ ...old, sourceId: 'series:starter-principles', episodeId: undefined,
      contentVersion: '1.0.0', currentTimeSec: 13.5, cueId: undefined, cueOffsetSec: undefined });
    const { state } = restoreQueue(ctx, saved);
    expect(state.resumePoint).toMatchObject({ key: old.currentTermId, currentTimeSec: 13.5 });
    expect(resolveListeningTerm(state.currentTermId)?.episode).toBeUndefined();
  });

  it('rejects removed revisions and untrusted queue order, remaining in the reviewed group', () => {
    for (const episodeId of ['removed', old.episodeId]) {
      const saved = sanitizeSessionV3({ ...old, episodeId, contentVersion: 'missing',
        sourceId: 'series:retired', queueTermIds: [first.episodeId, 'elec-ohm', 'test-optional'] });
      const { state, changed } = restoreQueue(ctx, saved);
      expect(changed).toBe(true);
      expect(state.resumePoint).toBeUndefined();
      expect(getUpcomingItems(state, ctx).map(item => item.termId)).toEqual([second.episodeId]);
    }
  });

  it('preserves the inserted item, remainder, return time, and visited set across reload', () => {
    const { state } = restoreQueue(ctx, sanitizeSessionV3(old));
    const detour = playSingleTerm(state, 'test-optional', ctx, state.resumePoint);
    const fifo = enqueueUpNext(enqueueUpNext(detour, 'elec-ohm'), second.episodeId);
    const preview = getUpcomingItems(fifo, ctx).map(item => item.termId);
    expect(preview).toEqual(['elec-ohm', second.episodeId, first.episodeId]);
    let q = fifo;
    for (const key of preview) {
      const snapshot = queueSnapshot(q, resolveListeningTerm(q.currentTermId)!);
      const restored = restoreQueue(ctx, sanitizeSessionV3(JSON.stringify(snapshot))).state;
      expect(restored.currentTermId).toBe(q.currentTermId);
      expect(restored.visitedInPass).toEqual(q.visitedInPass);
      q = advanceQueueNext(restored, ctx, 'natural').state;
      expect(q.currentTermId).toBe(key);
    }
    expect(q.resumePoint).toEqual(state.resumePoint);
    expect(advanceQueueNext(q, ctx, 'natural').didAdvance).toBe(false);
    expect(advanceQueuePrev(detour, ctx).state.resumePoint).toEqual(state.resumePoint);
  });

  it('keeps the selected cut at the last boundary without starting its replacement', () => {
    const { state } = restoreQueue(ctx, sanitizeSessionV3(old));
    const last = advanceQueueNext({ ...state, queueTermIds: [first.episodeId] }, ctx, 'natural');
    expect(last.didAdvance).toBe(false);
    expect(last.state.resumePoint).toMatchObject({ revision: old.contentVersion, currentTimeSec: 0 });
  });

  it('uses authored cue boundaries without requiring sentence punctuation', () => {
    const term = resolveListeningTerm(second.episodeId)!;
    const flat = flattenTermSentences(term);
    expect(flat.hasExactTiming).toBe(true);
    expect(flat.sentences.map(s => s.text)).toEqual(term.episode!.cues.map(c => c.text));
  });
});

describe('media evidence', () => {
  const e = getEpisode(first.episodeId)!;
  const base = { termId: e.termId, episodeId: e.episodeId, revision: e.revision, durationSec: e.duration };

  it('keeps the prior history intact and counts only the union on a natural end', () => {
    const legacy = JSON.stringify([{ termId: e.termId, naturalCompletions: 4 }]);
    const store = createMemoryStorageAdapter({ [HISTORY_KEY]: legacy });
    const lib = createLibraryController(store);
    lib.recordPlayback({ ...base, ranges: [], event: 'snapshot' });
    expect(lib.getState().history).toHaveLength(1);
    lib.recordPlayback({ ...base, event: 'snapshot', ranges: [[0, 50], [10, 25], [85, 100]] });
    lib.recordPlayback({ ...base, event: 'end', ranges: [[0, 50]] });
    expect(lib.getState().history[0]).toMatchObject({ naturalEnds: 1, naturalCompletions: 0, playedRanges: [[0, 50], [85, 100]] });
    lib.recordPlayback({ ...base, event: 'skip', ranges: [[0, 60]] });
    const reloaded = createLibraryController(store);
    reloaded.recordPlayback({ ...base, event: 'end', ranges: [[55, e.duration]] });
    reloaded.recordPlayback({ ...base, event: 'end', ranges: [] });
    expect(reloaded.getState().history[0]).toMatchObject({ naturalEnds: 3, naturalCompletions: 1,
      playedRanges: [[0, e.duration]], manualSkips: 1, passRanges: [] });
    reloaded.recordPlayback({ ...base, event: 'skip', revision: old.contentVersion, ranges: [[0, 1]] });
    reloaded.recordPlayback({ ...base, event: 'skip', episodeId: second.episodeId, revision: second.revision, ranges: [] });
    expect(createLibraryController(store).getState().history).toHaveLength(4);
    expect(store.getItem(HISTORY_KEY)).toBe(legacy);
  });

  it('does not mask a failed progress write with a successful history write', () => {
    const store = createMemoryStorageAdapter();
    const lib = createLibraryController(store);
    const write = store.setItem;
    store.setItem = (key, value) => { if (key !== SESSION_V3_KEY) write(key, value); };
    lib.saveSession({ ...createDefaultSession(), currentTimeSec: 3 });
    lib.recordPlayback({ ...base, event: 'snapshot', ranges: [[0, 3]] });
    expect(store.getItem(LISTENING_HISTORY_KEY)).toBeTruthy();
    expect(lib.getState().storageUnavailable).toBe(true);
  });

  it('discards invalid evidence without filling gaps', () => {
    expect(mergePlayedRanges([[3, 7], [0, 1], [1, 2], [NaN, 4], [-1, 2], [4, 3], [8, 10]], 5))
      .toEqual([[0, 2], [3, 5]]);
  });
});
