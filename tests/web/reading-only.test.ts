import { expect, it, vi } from 'vitest';
import { createDefaultSession } from '../../src/library';
import { restoreQueue } from '../../src/queue/session';
import { createInitialQueueState, type QueueResolveContext } from '../../src/queue';
import { getTermsByDiscipline } from '../../src/data';

vi.mock('../../src/episodes/builtin', () => import('./fixtures/empty'));
vi.mock('../../src/data/terms', () => import('./fixtures/library'));
vi.mock('../../src/data/content', async () => ({
  disciplines: (await import('./fixtures/library')).disciplines, extensions: [], series: [],
}));
const ctx: QueueResolveContext = {
  customPlaylists: [], starredIds: [], masteredIds: [], recentPlayedIds: [],
  recordedTermIds: new Set(), canUseSpeech: false, skipMastered: false,
};

it('keeps reading available without an approved recording or curated series', () => {
  const saved = createDefaultSession();
  const expected = getTermsByDiscipline('electrical').map(term => term.id);
  expect(expected.length).toBeGreaterThan(1);
  expect(saved.queueTermIds).toEqual(expected);
  for (const state of [createInitialQueueState(ctx), restoreQueue(ctx, saved).state]) {
    expect(state).toMatchObject({ currentTermId: expected[0], sourceId: 'disc:electrical',
      queueTermIds: expected, cursorIndex: 0, exhaustedReason: 'no-playable-audio' });
  }
});
