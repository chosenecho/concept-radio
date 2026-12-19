import './fixtures/install';
import { describe, expect, it, vi } from 'vitest';
import { approvedSeries, catalogVersion } from '../../src/episodes';
import { sanitizeSessionV3 } from '../../src/library';
import { firstAppendedStep } from '../../src/queue/completion';
import { restoreQueue } from '../../src/queue/session';
import type { QueueResolveContext } from '../../src/queue';

vi.mock('../../src/data/editions', () => ({
  previousEditions: new Map([['short-02-1234567890abcdef', 2]]),
}));

vi.mock('../../src/episodes/builtin', async () => {
  const { input } = await import('./fixtures/episode');
  const episodes = ['survivorship-bias', 'opportunity-cost', 'diminishing-marginal-utility', 'anchoring-effect']
    .map((episodeId, i) => {
      const sha256 = String(i + 1).repeat(64);
      return { ...input.episodes[0], episodeId, revision: 'cut-' + i, sha256, duration: 30,
        audioUrl: '/episodes/' + episodeId + '.' + sha256.slice(0, 16) + '.mp3',
        cues: [{ id: 'sentence-' + i, text: '测试稿。', start: 0, end: 30, paragraph: 0 }] };
    });
  const steps = episodes.map(({ episodeId, revision }) => ({ episodeId, revision, bridgeReason: '测试顺序' }));
  return { input: { ...input, version: 'test-new', scope: 'fixture', episodes,
    series: { ...input.series, id: 'short-03', steps } } };
});

const ctx: QueueResolveContext = { customPlaylists: [], starredIds: [], masteredIds: [], skipMastered: false,
  recordedTermIds: new Set(), recentPlayedIds: [], canUseSpeech: false };
const keys = approvedSeries.steps.map(s => s.episodeId);
const done = {
  version: 3, completed: true, sourceId: 'series:short-02', catalogVersion: 'short-02-1234567890abcdef',
  cursorIndex: 1, queueTermIds: keys.slice(0, 2), episodeId: keys[1], currentTermId: approvedSeries.steps[1].termId,
  stageIndex: 0, sentenceIndex: 0, currentTimeSec: 0, cueId: 'sentence-1', cueOffsetSec: 0,
  upNextIds: [], contentVersion: 'cut-1', updatedAt: 82,
};

describe('append-only short series migration', () => {
  it('lands on exactly the first unseen story, remains there after another reload, and creates no end', () => {
    const saved = sanitizeSessionV3(JSON.stringify(done));
    expect(saved).toMatchObject({ episodeId: keys[2], queueTermIds: keys, updatedAt: 82, cursorIndex: 2,
      sourceId: 'series:short-03', cueId: 'sentence-2', cueOffsetSec: 0, currentTimeSec: 0, catalogVersion });
    expect(saved.completed).toBeFalsy();
    for (const s of [saved, sanitizeSessionV3(saved)]) {
      const { state, changed } = restoreQueue(ctx, s);
      expect(changed).toBe(false);
      expect(state).toMatchObject({ currentTermId: keys[2], cursorIndex: 2, exhaustedReason: null });
      expect(state.resumePoint).toMatchObject({ key: keys[2], currentTimeSec: 0, revision: 'cut-2' });
    }
  });

  it('never infers an end from a repaired, partial, foreign or wrongly ordered session', () => {
    for (const patch of [
      { completed: false }, { completed: 1 }, { version: 2 }, { currentTimeSec: .1 }, { cueOffsetSec: 1 },
      { cueId: 'sentence-0' }, { cursorIndex: 0 }, { stageIndex: 1 }, { sentenceIndex: -1 },
      { sourceId: 'series:short-03' }, { catalogVersion: 'short-02-0000000000000000' },
      { queueTermIds: [...done.queueTermIds].reverse() }, { queueTermIds: [...done.queueTermIds, 'bad'] },
      { queueTermIds: keys }, { queueTermIds: null }, { episodeId: keys[0] }, { contentVersion: 'replaced' },
      { currentTermId: 'replaced' }, { upNextIds: ['queued'] }, { upNextIds: undefined }, { singleReturnSnapshot: {} },
    ]) {
      const input = { ...done, ...patch };
      expect(firstAppendedStep(input), JSON.stringify(patch)).toBeUndefined();
      expect(sanitizeSessionV3(input).episodeId, JSON.stringify(patch)).not.toBe(keys[2]);
    }
  });
});
