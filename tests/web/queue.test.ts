import './fixtures/install';
import './fixtures/single';
import { describe, expect, it } from 'vitest';
import { getTermsByDiscipline, termByIdMap } from '../../src/data';
import { AUDIO_STAGE_STARTS } from '../../src/data/audioTimings';
import { resolveListeningTerm } from '../../src/episodes';
import { createLibraryController, createMemoryStorageAdapter } from '../../src/library';
import { queueSnapshot, restoreQueue } from '../../src/queue/session';
import type { CustomPlaylist } from '../../src/library/playlists';
import {
  advanceQueueNext,
  advanceQueuePrev,
  createInitialQueueState,
  DEFAULT_EDITORIAL_SERIES_ID,
  DEFAULT_QUEUE_SOURCE_ID,
  EDITORIAL_SERIES,
  editorialSeriesByIdMap,
  enqueueUpNext,
  getEditorialSeries,
  getNextEditorialSeries,
  getUpcomingItems,
  handleCustomPlaylistDeleted,
  isValidQueueSourceId,
  playSingleTerm,
  removeUpNext,
  replayCurrentQueue,
  resolveSourceDescriptor,
  switchQueueSource,
  type QueueResolveContext,
} from '../../src/queue';

const RECORDED_TERM_IDS = new Set<string>(Object.keys(AUDIO_STAGE_STARTS));

function makeContext(overrides: Partial<QueueResolveContext> = {}): QueueResolveContext {
  return {
    customPlaylists: [],
    starredIds: [],
    masteredIds: [],
    skipMastered: false,
    recentPlayedIds: [],
    recordedTermIds: RECORDED_TERM_IDS,
    preferRecordedInDefault: true,
    canUseSpeech: true,
    ...overrides,
  };
}

const SAMPLE_PLAYLIST: CustomPlaylist = {
  id: 'pl-test-1',
  name: '电路与经济学精选',
  disciplines: ['electrical', 'economics'],
  levels: [1],
  order: 'discipline',
  createdAt: 1000,
  updatedAt: 1000,
};

describe('editorial series data integrity', () => {
  it('clears completion even when replay starts the very same recording at zero', () => {
    const ctx = makeContext();
    const store = createMemoryStorageAdapter();
    const lib = createLibraryController(store);
    const { state } = restoreQueue(ctx, lib.getState().session);
    expect(state.queueTermIds).toHaveLength(1);
    const term = resolveListeningTerm(state.currentTermId)!;
    const initial = queueSnapshot(state, term);
    expect(initial.completed).toBe(false);
    const end = advanceQueueNext(state, ctx, 'natural').state;
    lib.saveSession(queueSnapshot(end, term));
    const reloaded = createLibraryController(store);
    const restored = restoreQueue(ctx, reloaded.getState().session).state;
    expect(restored.exhaustedReason).toBe('completed');
    const replay = replayCurrentQueue(restored, ctx);
    expect(queueSnapshot(replay, term)).toEqual(initial);
    reloaded.saveSession(queueSnapshot(replay, term));
    expect(restoreQueue(ctx, createLibraryController(store).getState().session).state.exhaustedReason).toBeNull();
  });

  it('keeps the ordinary queue end local to its own source', () => {
    const ctx = makeContext({ starredIds: ['elec-ohm'] });
    const stars = createInitialQueueState(ctx, { sourceId: 'preset:stars' });
    const end = advanceQueueNext(stars, ctx, 'natural').state;
    expect(end.exhaustedReason).toBe('completed');
    expect(queueSnapshot(end, resolveListeningTerm(end.currentTermId)!).completed).toBe(false);
  });

  it('ends the preview without silently starting the legacy rotation and respects up next', () => {
    const ctx = makeContext();
    const state = createInitialQueueState(ctx, { sourceId: 'series:daily-choices' });
    expect(state.currentTermId).toBe(getEditorialSeries('daily-choices')!.steps[0].episodeId);
    expect(getUpcomingItems(state, ctx, 3)).toEqual([]);
    expect(advanceQueueNext(state, ctx, 'natural').didAdvance).toBe(false);
    const withNext = enqueueUpNext(state, 'elec-ohm');
    expect(advanceQueueNext(withNext, ctx, 'natural').state.currentTermId).toBe('elec-ohm');
  });

  it('defines 6 curated series with valid term IDs and verified recordings for all-recorded series', () => {
    expect(DEFAULT_EDITORIAL_SERIES_ID).toBe('starter-principles');
    expect(DEFAULT_QUEUE_SOURCE_ID).toBe('series:starter-principles');
    expect(EDITORIAL_SERIES).toHaveLength(6);
    expect(editorialSeriesByIdMap.size).toBe(EDITORIAL_SERIES.length + 1);

    for (const series of EDITORIAL_SERIES) {
      expect(getEditorialSeries(series.id)).toBe(series);
      expect(series.steps.length).toBeGreaterThanOrEqual(3);
      for (const step of series.steps) {
        expect(termByIdMap.has(step.termId)).toBe(true);
        expect(step.bridgeReason.trim().length).toBeGreaterThan(0);
        if (series.audioProfile === 'all-recorded') {
          expect(AUDIO_STAGE_STARTS[step.termId]).toBeDefined();
        }
      }
    }

    const evo = getEditorialSeries('evolution-thinking');
    expect(evo?.audioProfile).toBe('mixed-or-speech');
    expect(evo?.steps.map((s) => s.termId)).toEqual([
      'bio-natural-selection',
      'bio-mutation-redundancy',
      'bio-genetic-drift',
    ]);
  });

  it('cycles to next editorial series and optionally filters to all-recorded only', () => {
    const afterSystemsAll = getNextEditorialSeries('systems-dynamics', false);
    expect(afterSystemsAll?.id).toBe('evolution-thinking');

    const afterSystemsRecorded = getNextEditorialSeries('systems-dynamics', true);
    expect(afterSystemsRecorded?.id).toBe('ai-engineering');
  });
});

describe('queue source validation and resolution', () => {
  it('validates all supported QueueSourceId variants accurately', () => {
    const customIds = new Set(['pl-test-1']);
    expect(isValidQueueSourceId('series:starter-principles')).toBe(true);
    expect(isValidQueueSourceId('series:does-not-exist')).toBe(false);
    expect(isValidQueueSourceId('disc:electrical')).toBe(true);
    expect(isValidQueueSourceId('disc:unknown')).toBe(false);
    expect(isValidQueueSourceId('cat:工程与硬件')).toBe(true);
    expect(isValidQueueSourceId('cat:不存在分类')).toBe(false);
    expect(isValidQueueSourceId('custom:pl-test-1', customIds)).toBe(true);
    expect(isValidQueueSourceId('custom:pl-test-1')).toBe(false);
    expect(isValidQueueSourceId('preset:l1-core')).toBe(true);
    expect(isValidQueueSourceId('preset:random')).toBe(true);
    expect(isValidQueueSourceId('preset:stars')).toBe(true);
    expect(isValidQueueSourceId('preset:invalid')).toBe(false);
  });

  it('handles empty preset:stars cleanly without advancing', () => {
    const ctx = makeContext({ starredIds: [] });
    const desc = resolveSourceDescriptor('preset:stars', ctx);
    expect(desc.termIds).toEqual([]);
    expect(desc.exhaustedReason).toBe('empty');
    expect(desc.exhaustedMessage).toBeTruthy();

    const init = createInitialQueueState(ctx);
    const { nextState } = switchQueueSource(init, 'preset:stars', ctx);
    expect(nextState.exhaustedReason).toBe('empty');
    expect(nextState.cursorIndex).toBe(-1);

    const res = advanceQueueNext(nextState, ctx, 'natural');
    expect(res.didAdvance).toBe(false);
    expect(res.state.exhaustedReason).toBe('empty');
  });

  it('reports all-filtered when skipMastered filters every term, but never filters preset:stars', () => {
    const elecIds = getTermsByDiscipline('electrical').map((t) => t.id);
    const ctx = makeContext({
      starredIds: ['elec-ohm', 'econ-opportunity-cost'],
      masteredIds: elecIds,
      skipMastered: true,
    });

    const discDesc = resolveSourceDescriptor('disc:electrical', ctx);
    expect(discDesc.termIds).toEqual([]);
    expect(discDesc.exhaustedReason).toBe('all-filtered');
    expect(discDesc.exhaustedMessage).toBeTruthy();

    // preset:stars is exempt from skipMastered
    const starsDesc = resolveSourceDescriptor('preset:stars', ctx);
    expect(starsDesc.termIds).toEqual(['elec-ohm', 'econ-opportunity-cost']);
    expect(starsDesc.exhaustedReason).toBeNull();
  });

  it('marks no-playable-audio when canUseSpeech is false and source has zero recorded terms, while keeping terms readable', () => {
    const ctx = makeContext({ canUseSpeech: false });
    const desc = resolveSourceDescriptor('series:evolution-thinking', ctx);
    expect(desc.exhaustedReason).toBe('no-playable-audio');
    expect(desc.exhaustedMessage).toBeTruthy();
    expect(desc.termIds).toEqual([
      'bio-natural-selection',
      'bio-mutation-redundancy',
      'bio-genetic-drift',
    ]);
  });
});

describe('queue initialization and session restoration', () => {
  it('starts at starter-principles / elec-ohm on first launch', () => {
    const ctx = makeContext();
    const state = createInitialQueueState(ctx);
    expect(state.sourceId).toBe('series:starter-principles');
    expect(state.currentTermId).toBe('elec-ohm');
    expect(state.cursorIndex).toBe(0);
    expect(state.selectionReason).toBe('编辑精选起点');
    expect(state.queueTermIds).toEqual([
      'elec-ohm',
      'econ-opportunity-cost',
      'econ-comparative-advantage',
    ]);
  });

  it('restores valid saved session and falls back safely on invalid saved source', () => {
    const ctx = makeContext();
    const restored = createInitialQueueState(ctx, {
      sourceId: 'series:systems-dynamics',
      queueTermIds: [
        'sys-stock-flow',
        'sys-negative-feedback',
        'sys-positive-feedback',
        'sys-tipping-point',
      ],
      cursorIndex: 2,
      currentTermId: 'sys-positive-feedback',
      visitedInPass: ['sys-stock-flow', 'sys-negative-feedback', 'sys-positive-feedback'],
    });
    expect(restored.sourceId).toBe('series:systems-dynamics');
    expect(restored.currentTermId).toBe('sys-positive-feedback');
    expect(restored.cursorIndex).toBe(2);

    const fallback = createInitialQueueState(ctx, {
      sourceId: 'custom:deleted-playlist',
      currentTermId: 'elec-ac-dc',
    });
    expect(fallback.sourceId).toBe(DEFAULT_QUEUE_SOURCE_ID);
    expect(fallback.currentTermId).toBe('elec-ohm');
  });
});

describe('upNext priority, playSingleTerm detour, and prev navigation', () => {
  it('prioritizes manual upNext FIFO queue over current queue without interrupting current term', () => {
    const ctx = makeContext();
    let state = createInitialQueueState(ctx);
    expect(state.currentTermId).toBe('elec-ohm');

    state = enqueueUpNext(state, 'sys-stock-flow');
    state = enqueueUpNext(state, 'cs-gradient-descent');
    // Deduplicating re-enqueue moves item to end without duplicates
    state = enqueueUpNext(state, 'sys-stock-flow');
    expect(state.currentTermId).toBe('elec-ohm');
    expect(state.upNextIds).toEqual(['cs-gradient-descent', 'sys-stock-flow']);

    state = removeUpNext(state, 'sys-stock-flow');
    expect(state.upNextIds).toEqual(['cs-gradient-descent']);

    const step1 = advanceQueueNext(state, ctx, 'natural');
    expect(step1.didAdvance).toBe(true);
    expect(step1.state.currentTermId).toBe('cs-gradient-descent');
    expect(step1.state.selectionReason).toBe('接着听');
    expect(step1.state.upNextIds).toEqual([]);

    // Next advances smoothly back into the remaining current queue
    const step2 = advanceQueueNext(step1.state, ctx, 'natural');
    expect(step2.didAdvance).toBe(true);
    expect(step2.state.currentTermId).toBe('econ-opportunity-cost');
    expect(step2.state.cursorIndex).toBe(1);
  });

  it('returns to original queue on natural end after playSingleTerm, and preserves original snapshot across consecutive single plays', () => {
    const ctx = makeContext();
    const initial = createInitialQueueState(ctx);
    expect(initial.sourceId).toBe('series:starter-principles');
    expect(initial.currentTermId).toBe('elec-ohm');

    // First single-term detour
    const detour1 = playSingleTerm(initial, 'bio-natural-selection', ctx);
    expect(detour1.currentTermId).toBe('bio-natural-selection');
    expect(detour1.selectionReason).toBe('单条播放（播完回到原队列）');
    expect(detour1.singleReturnSnapshot).toEqual({
      sourceId: 'series:starter-principles',
      queueTermIds: ['elec-ohm', 'econ-opportunity-cost', 'econ-comparative-advantage'],
      cursorIndex: 0,
      sourceLabel: '三条入门原理',
    });

    // Consecutive second single-term detour MUST preserve the ORIGINAL snapshot
    const detour2 = playSingleTerm(detour1, 'sys-tipping-point', ctx);
    expect(detour2.currentTermId).toBe('sys-tipping-point');
    expect(detour2.singleReturnSnapshot).toEqual(detour1.singleReturnSnapshot);

    // Natural end returns cleanly to next unvisited item in starter-principles
    const returned = advanceQueueNext(detour2, ctx, 'natural');
    expect(returned.didAdvance).toBe(true);
    expect(returned.state.sourceId).toBe('series:starter-principles');
    expect(returned.state.currentTermId).toBe('econ-opportunity-cost');
    expect(returned.state.cursorIndex).toBe(1);
    expect(returned.state.singleReturnSnapshot).toBeNull();
    expect(returned.state.selectionReason).toBe('回到原队列');
  });

  it('restores interrupted item when advanceQueuePrev is called during a single-term detour', () => {
    const ctx = makeContext();
    const initial = createInitialQueueState(ctx);
    const detour = playSingleTerm(initial, 'sys-stock-flow', ctx);

    const prevRes = advanceQueuePrev(detour, ctx);
    expect(prevRes.didAdvance).toBe(true);
    expect(prevRes.state.currentTermId).toBe('elec-ohm');
    expect(prevRes.state.cursorIndex).toBe(0);
    expect(prevRes.state.singleReturnSnapshot).toBeNull();
    expect(prevRes.state.selectionReason).toBe('回到原队列');

    // Stepping prev at index 0 clamps cleanly without spinning
    const atZero = advanceQueuePrev(prevRes.state, ctx);
    expect(atZero.didAdvance).toBe(false);
    expect(atZero.state.currentTermId).toBe('elec-ohm');
  });
});

describe('strict scope bounding, custom playlist deletion, and anti-spin termination', () => {
  it('strictly bounds user-selected discipline queue and never escapes to another discipline or series', () => {
    const ctx = makeContext();
    const initial = createInitialQueueState(ctx);
    const { nextState, undoSnapshot } = switchQueueSource(initial, 'disc:biology', ctx);
    expect(undoSnapshot).toBe(initial);

    const bioIds = new Set(getTermsByDiscipline('biology').map((t) => t.id));
    expect(nextState.queueTermIds.length).toBe(bioIds.size);

    let curr = nextState;
    const seen: string[] = [curr.currentTermId];
    for (let guard = 0; guard < bioIds.size + 5; guard++) {
      const res = advanceQueueNext(curr, ctx, 'natural');
      if (!res.didAdvance) {
        expect(res.state.exhaustedReason).toBe('completed');
        expect(res.state.exhaustedMessage).toBeTruthy();
        expect(res.state.sourceId).toBe('disc:biology');
        break;
      }
      curr = res.state;
      expect(curr.sourceId).toBe('disc:biology');
      expect(bioIds.has(curr.currentTermId)).toBe(true);
      seen.push(curr.currentTermId);
    }

    expect(seen.length).toBe(bioIds.size);
    expect(new Set(seen).size).toBe(bioIds.size);

    // Replay resets visitedInPass and starts from index 0
    const replayed = replayCurrentQueue(curr, ctx);
    expect(replayed.cursorIndex).toBe(0);
    expect(replayed.currentTermId).toBe(nextState.queueTermIds[0]);
    expect(replayed.exhaustedReason).toBeNull();
    expect(replayed.visitedInPass).toEqual([nextState.queueTermIds[0]]);
  });

  it('falls back cleanly to default editorial series when the active custom playlist is deleted', () => {
    const ctx = makeContext({ customPlaylists: [SAMPLE_PLAYLIST] });
    const initial = createInitialQueueState(ctx);
    const { nextState: inCustom } = switchQueueSource(initial, 'custom:pl-test-1', ctx);
    expect(inCustom.sourceId).toBe('custom:pl-test-1');

    const afterDelete = handleCustomPlaylistDeleted(inCustom, 'pl-test-1', ctx);
    expect(afterDelete.sourceId).toBe(DEFAULT_QUEUE_SOURCE_ID);
    expect(afterDelete.currentTermId).toBe('elec-ohm');
    expect(afterDelete.exhaustedReason).toBeNull();
  });

  it('deduplicates recentPlayedIds across automatic editorial series transitions and terminates after 1 full pass', () => {
    // Mark elec-vcr as recently played; advancing from starter-principles into electricity-core
    // should skip elec-vcr and elec-ohm (already visited) to land on elec-series-parallel.
    const ctx = makeContext({
      preferRecordedInDefault: true,
      recentPlayedIds: ['elec-vcr'],
    });
    let state = createInitialQueueState(ctx);
    const played: string[] = [state.currentTermId];

    // Finish starter-principles (3 terms)
    let res = advanceQueueNext(state, ctx, 'natural');
    expect(res.didAdvance).toBe(true);
    state = res.state;
    played.push(state.currentTermId); // econ-opportunity-cost

    res = advanceQueueNext(state, ctx, 'natural');
    expect(res.didAdvance).toBe(true);
    state = res.state;
    played.push(state.currentTermId); // econ-comparative-advantage

    // Transition to next editorial series (electricity-core), skipping recent elec-vcr & visited elec-ohm
    res = advanceQueueNext(state, ctx, 'natural');
    expect(res.didAdvance).toBe(true);
    state = res.state;
    expect(state.sourceId).toBe('series:electricity-core');
    expect(state.currentTermId).toBe('elec-series-parallel');
    played.push(state.currentTermId);

    // Keep advancing until exhausted — must terminate cleanly within 1 full pass (never spin!)
    let terminated = false;
    for (let guard = 0; guard < 40; guard++) {
      const nextRes = advanceQueueNext(state, ctx, 'natural');
      if (!nextRes.didAdvance) {
        terminated = true;
        expect(nextRes.state.exhaustedReason).toBe('completed');
        expect(nextRes.state.exhaustedMessage).toBeTruthy();
        break;
      }
      state = nextRes.state;
      // Since preferRecordedInDefault is true, evolution-thinking (mixed-or-speech) is skipped
      expect(state.sourceId).not.toBe('series:evolution-thinking');
      played.push(state.currentTermId);
    }

    expect(terminated).toBe(true);
    // No term should ever be played twice in a single pass
    expect(new Set(played).size).toBe(played.length);
  });

  it('builds ordered upcoming preview across upNext, current/return queue, and next editorial series', () => {
    const ctx = makeContext({ preferRecordedInDefault: true });
    let state = createInitialQueueState(ctx);
    state = enqueueUpNext(state, 'sys-emergence');

    const upcoming = getUpcomingItems(state, ctx, 5);
    expect(upcoming).toHaveLength(5);
    expect(upcoming[0]).toEqual({
      termId: 'sys-emergence',
      reason: '接着听',
      source: 'up-next',
    });
    expect(upcoming[1].termId).toBe('econ-opportunity-cost');
    expect(upcoming[1].source).toBe('current-queue');
    expect(upcoming[2].termId).toBe('econ-comparative-advantage');
    expect(upcoming[2].source).toBe('current-queue');
    expect(upcoming[3].termId).toBe('elec-vcr');
    expect(upcoming[3].source).toBe('next-series');
    expect(upcoming[4].termId).toBe('elec-series-parallel');
    expect(upcoming[4].source).toBe('next-series');
  });
});
