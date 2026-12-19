import './fixtures/install';
import { describe, expect, it, vi } from 'vitest';
import { approvedSeries, getEpisode, resolveListeningTerm } from '../../src/episodes';
import {
  createDefaultSession, createLibraryController, createMemoryStorageAdapter, HISTORY_KEY,
  sanitizeHistoryList, sanitizeSessionV3,
} from '../../src/library';
import { createEpisodeSearch } from '../../src/library/episodeSearch';
import {
  advanceQueueNext, advanceQueuePrev, enqueueUpNext, getUpcomingItems, playSingleTerm,
  switchQueueSource, type QueueResolveContext, type QueueState,
} from '../../src/queue';
import { queueSnapshot, restoreQueue } from '../../src/queue/session';

// All six cuts deliberately share a revision label. The last two share a
// concept as well, so neither the concept nor revision can identify the audio.
vi.mock('../../src/episodes/builtin', async () => {
  const { input } = await import('./fixtures/episode');
  const episodes = [
    ['one', '第一篇', 'econ-opportunity-cost'], ['two', '第二篇', 'econ-marginal'],
    ['three', '第三篇', 'psy-anchoring'], ['four', '第四篇', 'elec-ohm'],
    ['sunk-cost', '沉没成本', 'psy-loss-aversion'], ['loss-aversion', '损失厌恶', 'psy-loss-aversion'],
  ].map(([episodeId, title, termId], i) => {
    const sha256 = String(i + 1).repeat(64);
    return { ...input.episodes[0], episodeId, title, termId, termIds: [termId], revision: 'r1',
      enTerm: episodeId.replace('-', ' '), sha256, audioUrl: '/episodes/' + episodeId + '.' + sha256.slice(0, 16) + '.mp3',
      duration: 40, cues: [{ id: 'cue', paragraph: 0, text: title, start: 0, end: 40 }] };
  });
  const steps = episodes.map(({ episodeId, revision }) => ({ episodeId, revision, bridgeReason: '工程测试' }));
  return { input: { ...input, scope: 'fixture', version: 'six-cuts', episodes, series: { ...input.series, steps } } };
});

const ctx: QueueResolveContext = { customPlaylists: [], starredIds: [], masteredIds: [], skipMastered: false,
  recordedTermIds: new Set(), recentPlayedIds: [], canUseSpeech: false };
const concept = 'psy-loss-aversion';
const fifth = 'sunk-cost';
const sixth = 'loss-aversion';
const source = ('series:' + approvedSeries.id) as const;
const point = { key: fifth, revision: 'r1', stageIndex: 0, sentenceIndex: 0, currentTimeSec: 7.25 };
const start = (key: string) => switchQueueSource(restoreQueue(ctx, createDefaultSession()).state, source, ctx, key).nextState;
const next = (q: QueueState) => advanceQueueNext(q, ctx, 'natural').state;
const snapshot = (q: QueueState) => queueSnapshot(q, resolveListeningTerm(q.currentTermId)!);
const reload = (q: QueueState) => restoreQueue(ctx, sanitizeSessionV3(JSON.stringify({ version: 3, ...snapshot(q) }))).state;

describe('approved recordings with a shared concept', () => {
  it('ranks the matching episode, keeps its sibling out of exact results and retains the library entry', () => {
    const index = createEpisodeSearch(ctx.recordedTermIds);
    expect(index.search('损失厌恶', false).map(index.keyFor)).toEqual(expect.arrayContaining([sixth, concept]));
    expect(index.search('损失厌恶', false).map(index.keyFor)[0]).toBe(sixth);
    expect(index.search('损失厌恶', true).map(index.keyFor)).toEqual([sixth]);
    expect(index.search('沉没成本', true).map(index.keyFor)).toEqual([fifth]);
    expect(index.search('loss aversion', true).map(index.keyFor)).toEqual([sixth]);
    expect(index.search('', true).map(index.keyFor).filter(k => k === fifth || k === sixth)).toEqual([fifth, sixth]);
    expect(index.rowsFor(resolveListeningTerm(concept)!).map(index.keyFor)).toEqual([concept, fifth, sixth]);
  });

  it('keeps two histories, evidence, old concept history and a single star through storage and undo', () => {
    const legacy = JSON.stringify([{ termId: concept, naturalCompletions: 2, lastTimeSec: 3 }]);
    const store = createMemoryStorageAdapter({ [HISTORY_KEY]: legacy });
    const lib = createLibraryController(store);
    lib.toggleStar(concept);
    for (const [episodeId, seconds] of [[fifth, 7.25], [sixth, 16.5]] as const) {
      lib.recordPlayback({ termId: concept, episodeId, revision: 'r1', durationSec: 40,
        ranges: [[0, seconds]], event: 'snapshot', position: { ...point, currentTimeSec: seconds } });
    }
    lib.recordManualSkip(concept);
    lib.restoreHistory(lib.clearHistory());
    const { history, starredIds } = createLibraryController(store).getState();
    expect(history).toHaveLength(3);
    expect(starredIds).toEqual([concept]);
    expect(history.find(h => h.episodeId === fifth)).toMatchObject({ lastTimeSec: 7.25, playedRanges: [[0, 7.25]] });
    expect(history.find(h => h.episodeId === sixth)).toMatchObject({ lastTimeSec: 16.5, playedRanges: [[0, 16.5]] });
    expect(history.find(h => !h.episodeId)).toMatchObject({ manualSkips: 1, naturalCompletions: 2 });
    expect(store.getItem(HISTORY_KEY)).toBe(legacy);
  });

  it('does not merge unversioned episode records into the old concept or accept a wrong owner', () => {
    const rows = [fifth, sixth, undefined].map(episodeId => ({ termId: concept, episodeId }));
    const store = createMemoryStorageAdapter({ [HISTORY_KEY]: JSON.stringify(rows) });
    const lib = createLibraryController(store);
    lib.recordNaturalCompletion(concept, 1);
    expect(lib.getState().history.map(h => h.episodeId)).toEqual([undefined, fifth, sixth]);
    expect(sanitizeHistoryList([{ termId: 'elec-ohm', episodeId: fifth, revision: 'r1' }])).toEqual([]);
  });

  it('restores the correct cut, including a damaged cursor, and completes only on the last natural end', () => {
    const a = start(fifth);
    const b = next(a);
    expect(b.currentTermId).toBe(sixth);
    expect(getEpisode(fifth)!.audioUrl).not.toBe(getEpisode(sixth)!.audioUrl);
    const saved = sanitizeSessionV3({ ...snapshot(b), cursorIndex: 55, cueOffsetSec: 11, currentTimeSec: 11 });
    const restored = restoreQueue(ctx, saved).state;
    expect(restored.cursorIndex).toBe(5);
    expect(restored.resumePoint).toMatchObject({ key: sixth, currentTimeSec: 11 });
    expect(reload(next(restored)).exhaustedReason).toBe('completed');
    expect(reload(advanceQueuePrev(restored, ctx).state).currentTermId).toBe(fifth);
    expect(next(advanceQueuePrev(restored, ctx).state).currentTermId).toBe(sixth);
  });

  it('returns from the sibling once at the exact original position after reload', () => {
    const single = reload(playSingleTerm(start(fifth), sixth, ctx, point));
    expect(getUpcomingItems(single, ctx).map(i => i.termId)).toEqual([fifth]);
    const returned = next(single);
    expect(returned.resumePoint).toEqual(point);
    expect(returned.singleReturnSnapshot).toBeNull();
    expect(advanceQueueNext(returned, ctx, 'natural').didAdvance).toBe(false);
    expect(playSingleTerm(single, fifth, ctx)).toMatchObject({ singleReturnSnapshot: null, resumePoint: point });
  });

  it('anchors a single play to its original episode after an earlier cut is removed', () => {
    const single = playSingleTerm(start(fifth), sixth, ctx, point);
    const saved = sanitizeSessionV3({ ...snapshot(single),
      queueTermIds: ['removed', ...single.queueTermIds], cursorIndex: single.cursorIndex + 1 });
    const restored = restoreQueue(ctx, saved).state;
    expect(restored.currentTermId).toBe(sixth);
    expect(restored.cursorIndex).toBe(4);
    expect(next(restored)).toMatchObject({ currentTermId: fifth, cursorIndex: 4, resumePoint: point });
  });

  it('re-anchors an old concept-only queue by its recorded episode, even for a shared concept', () => {
    const saved = sanitizeSessionV3({ ...snapshot(start(sixth)), catalogVersion: undefined,
      cursorIndex: 0, queueTermIds: [concept] });
    expect(restoreQueue(ctx, saved).state).toMatchObject({ currentTermId: sixth, cursorIndex: 5 });
  });

  it('allows previous then next through the same pair and consumes an explicitly queued return once', () => {
    const single = playSingleTerm(start(fifth), sixth, ctx, point);
    const fifo = reload(enqueueUpNext(enqueueUpNext(single, fifth), 'one'));
    expect(getUpcomingItems(fifo, ctx).map(i => i.termId)).toEqual([fifth, 'one']);
    expect(next(fifo)).toMatchObject({ resumePoint: point, singleReturnSnapshot: null, upNextIds: ['one'] });
    const previous = advanceQueuePrev(enqueueUpNext(single, fifth), ctx).state;
    expect(previous.upNextIds).toEqual([]);
    expect(advanceQueueNext(previous, ctx, 'manual').state.currentTermId).toBe(sixth);
  });

  it('queues both recordings independently and skips neither nor repeats them in the main list', () => {
    const q = reload(enqueueUpNext(enqueueUpNext(enqueueUpNext(start('four'), fifth), sixth), fifth));
    expect(q.upNextIds).toEqual([sixth, fifth]);
    expect(getUpcomingItems(q, ctx).map(i => i.termId)).toEqual([sixth, fifth]);
    const b = next(q);
    const a = next(reload(b));
    expect([b.currentTermId, a.currentTermId]).toEqual([sixth, fifth]);
    expect(advanceQueueNext(a, ctx, 'natural').didAdvance).toBe(false);
    expect(switchQueueSource(q, source, ctx, sixth).nextState.upNextIds).toEqual([fifth]);
  });
});
