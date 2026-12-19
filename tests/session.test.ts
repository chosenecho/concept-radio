import { afterEach, expect, it, vi } from 'vitest';
import { adjacent, moveId } from '../src/player/queue';
import { createStorage } from '../src/app/storage';
import { progressAt } from '../src/illustrations/progress';
afterEach(() => vi.unstubAllGlobals());

it('wraps previous and next within the selected queue', () => {
  const ids = ['2,0', '0,1', '5,2'];
  expect(adjacent(ids, '2,0', -1)).toEqual([5, 2]);
  expect(adjacent(ids, '5,2', 1)).toEqual([2, 0]);
  moveId(ids, 0, -1);
  expect(ids[0]).toBe('2,0');
  moveId(ids, 2, -1);
  expect(adjacent(ids, '2,0', 1)).toEqual([5, 2]);
});

function installStorage(input: Record<string, string> = {}) {
  const store = new Map(Object.entries(input));
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: store.set.bind(store),
  });
  return store;
}
function topic(id: string, ...names: string[]) {
  return {
    id,
    entries: names.map((name) => ({
      id: name,
      scriptSha256: 'v1',
      voices: [
        {
          voice: 'Serena',
          lines: [
            { start: 0, end: 4 },
            { start: 4, end: 8 },
          ],
        },
        {
          voice: 'Ryan',
          lines: [
            { start: 0, end: 8 },
            { start: 8, end: 10 },
          ],
        },
      ],
    })),
  };
}
const catalog = [topic('B', 'shared', 'two'), topic('A', 'shared')];
it('migrates v3 by old voice and recency while retaining exact topic sources in the queue', () => {
  const raw = JSON.stringify({
    voice: 'Ryan',
    catalogVersion: 3,
    index: [
      { id: 'A', terms: ['gone', 'shared'] },
      { id: 'B', terms: ['shared'] },
    ],
    q: 0,
    n: 1,
    pos: 4,
    saved: [0],
    recent: ['0,1', '1,0'],
    positions: { '0,1': 4, '1,0': 9 },
    custom: [{ name: 'A', ids: ['1,0', '0,1', '0,0'] }],
    playIds: ['0,1', '1,0', '0,0'],
  });
  const store = installStorage({ 'concept-radio-v3': raw });
  const storage = createStorage(catalog);
  const state = storage.restore();
  expect(state).toMatchObject({
    voice: 'Ryan',
    q: 1,
    n: 0,
    pos: 4,
    positions: { shared: { cue: 0, fraction: 0.5, version: 'v1' } },
    recent: ['1,0'],
    saved: new Set([1]),
    playIds: ['1,0', '0,0'],
    custom: [{ name: 'A', ids: ['0,0'] }],
  });
  expect(storage.restore()).toEqual(state);
  expect(store.get('concept-radio-v3-backup')).toBe(raw);
  expect(store.get('concept-radio-v3')).toBe(raw);
  expect(JSON.parse(store.get('concept-radio-v4')!)).toMatchObject({
    catalogVersion: 4,
    current: { topicId: 'A', conceptId: 'shared' },
    saved: ['A'],
    playIds: [
      { topicId: 'A', conceptId: 'shared' },
      { topicId: 'B', conceptId: 'shared' },
    ],
  });
  const reordered = createStorage([
    topic('A', 'shared'),
    topic('B', 'two', 'shared'),
  ]).restore();
  expect(reordered).toMatchObject({
    pos: 4,
    playIds: ['0,0', '1,1'],
    saved: new Set([0]),
  });
  const removed = createStorage([topic('B', 'two', 'shared')]).restore();
  expect(removed).toMatchObject({
    pos: 4,
    n: 1,
    recent: ['0,1'],
    playIds: ['0,1'],
    saved: new Set(),
  });
});

it('discards deleted rows, invalid metadata and outdated script progress', () => {
  const gone = { topicId: 'B', conceptId: 'gone' };
  installStorage({
    'concept-radio-v4': JSON.stringify({
      catalogVersion: 4,
      current: gone,
      playIds: [gone],
      recent: [gone],
      mode: 'bad',
      speed: -1,
      positions: {
        shared: { version: 'obsolete', cue: 1, fraction: 0.3 },
        two: { cue: 7, version: 'v1', fraction: 1 },
      },
    }),
  });
  expect(createStorage(catalog).restore()).toMatchObject({
    pos: 0,
    q: 0,
    n: 0,
    mode: '列表循环',
    speed: 1,
    positions: {},
    playIds: ['0,0', '0,1'],
    recent: [],
  });
  expect(adjacent([], '0,0', 1)).toEqual([0, 0]);
});

it.each([7.99984, 8, 80])(
  'resets a v3 position at or past the end (%s seconds)',
  (pos) => {
    installStorage({
      'concept-radio-v3': JSON.stringify({
        index: [{ id: 'B', terms: ['shared'] }],
        pos,
      }),
    });
    expect(createStorage(catalog).restore()!.pos).toBe(0);
  },
);

it('drops a terminal bookmark and limits recents after deduplication', () => {
  const names = Array.from({ length: 51 }, (_, i) => 'cr' + i);
  const recent = names.map((conceptId) => ({ topicId: 'B', conceptId }));
  installStorage({
    'concept-radio-v4': JSON.stringify({
      catalogVersion: 4,
      current: recent[0],
      positions: { cr0: { version: 'v1', cue: 1, fraction: 1 } },
      recent: [recent[0], ...recent],
    }),
  });
  const state = createStorage([topic('B', ...names)]).restore()!;
  expect(state.pos).toBe(0);
  expect(state.positions).toEqual({});
  expect(state.recent).toHaveLength(50);
  expect(state.recent.at(-1)).toBe('0,49');
});

it('does not read or write any records for an empty catalog', () => {
  const getItem = vi.fn(),
    setItem = vi.fn();
  vi.stubGlobal('localStorage', { getItem, setItem });
  const storage = createStorage([]);
  storage.restore();
  storage.save({});
  expect(getItem).not.toHaveBeenCalled();
  expect(setItem).not.toHaveBeenCalled();
});

it('reports storage failures and protects unreadable records', () => {
  const store = installStorage({ 'concept-radio-v4': '{broken' });
  const warn = vi.fn();
  const storage = createStorage(catalog, warn);
  storage.save(storage.restore());
  expect(warn).toHaveBeenCalledOnce();
  expect(store.get('concept-radio-v4')).toBe('{broken');
  vi.stubGlobal('localStorage', {
    getItem() {
      throw Error('unavailable');
    },
  });
  expect(createStorage(catalog, warn).restore()!.playIds).toHaveLength(2);
  expect(warn).toHaveBeenCalledTimes(2);
});

it('preserves the legacy state in memory when a backup cannot be written', () => {
  const raw = JSON.stringify({ index: [{ id: 'B', terms: ['two'] }], pos: 6 });
  const setItem = vi.fn(() => {
    throw Error('storage full');
  });
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => (key === 'concept-radio-v3' ? raw : null),
    setItem,
  });
  const warn = vi.fn();
  const storage = createStorage(catalog, warn);
  const state = storage.restore()!;
  expect(state.pos).toBe(6);
  storage.save(state);
  expect(warn).toHaveBeenCalledOnce();
  expect(setItem).toHaveBeenCalledExactlyOnceWith(
    'concept-radio-v3-backup',
    raw,
  );
});

it('tracks the active recording when seeking between subtitle cues', () => {
  const scene = { alt: 'test', beats: [[1, 0.6]] as const, draw() {} };
  const episode = { duration: 8, cues: [{ start: 0 }, { start: 4 }] };
  expect(progressAt(scene, episode, 6)).toBeCloseTo(0.8);
  expect(progressAt(scene, episode, 2)).toBeCloseTo(0.3);
  expect(progressAt(scene, episode, 8)).toBe(1);
});
