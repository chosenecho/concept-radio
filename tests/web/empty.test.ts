import { describe, expect, it, vi } from 'vitest';
import { createDefaultSession, createLibraryController, createMemoryStorageAdapter, sanitizeSessionV3 } from '../../src/library';
import { advanceQueueNext, createInitialQueueState, getUpcomingItems, type QueueResolveContext } from '../../src/queue';
import { restoreQueue } from '../../src/queue/session';
import { parseSession } from '../../src/app/App';
import { createCatalog } from '../../src/episodes/catalog';
import { input } from '../../src/episodes/builtin';

vi.mock('../../src/data/terms', () => ({ allTerms: [], readingFiles: {} }));
vi.mock('../../src/data/content', () => ({ disciplines: [], extensions: [], series: [] }));
vi.mock('../../src/episodes/builtin', () => import('./fixtures/empty'));

const ctx: QueueResolveContext = {
  customPlaylists: [], starredIds: [], masteredIds: [], recentPlayedIds: [],
  recordedTermIds: new Set(), canUseSpeech: false, skipMastered: false,
};

describe('empty library', () => {
  it('starts without inventing an item or persisting a removed key', () => {
    expect(parseSession(null)).toEqual({ sourceId: 'preset:l1-core', termId: '' });
    const session = createDefaultSession(1);
    expect(session).toMatchObject({ currentTermId: '', queueTermIds: [], cursorIndex: -1 });
    const library = createLibraryController(createMemoryStorageAdapter());
    expect(library.getState().session.queueTermIds).toEqual([]);
    const stale = { ...session, currentTermId: 'gone', episodeId: 'removed', queueTermIds: ['gone'] };
    expect(sanitizeSessionV3(stale)).toMatchObject({ currentTermId: '', queueTermIds: [], cursorIndex: -1 });
    const { state, changed } = restoreQueue(ctx, stale);
    expect(changed).toBe(true);
    for (const empty of [state, createInitialQueueState(ctx)]) {
      expect(empty).toMatchObject({ currentTermId: '', queueTermIds: [], cursorIndex: -1, exhaustedReason: 'empty' });
      expect(getUpcomingItems(empty, ctx, 3)).toEqual([]);
      expect(advanceQueueNext(empty, ctx, 'natural').didAdvance).toBe(false);
    }
  });

  it('does not allow an empty public release', () => {
    expect(() => createCatalog({ ...input, scope: 'public' })).toThrow(/Invalid listening catalog/);
  });
});
