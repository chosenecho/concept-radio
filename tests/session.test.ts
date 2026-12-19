import { afterEach, expect, it, vi } from 'vitest';
import { adjacent, moveId } from '../src/player/queue';
import { restore, save } from '../src/app/storage';
import { progressAt } from '../src/illustrations/progress';
import { topics } from '../src/app/catalog';
import { catalog as scripts } from '../src/app/catalog';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync } from 'node:fs';

afterEach(() => vi.unstubAllGlobals());

it('keeps a single scene and matching script for every playable concept', () => {
  const entries = topics.flatMap((t) => t.entries);
  expect(entries).toHaveLength(scripts.totalEpisodes);
  expect(scripts.topics).toHaveLength(scripts.totalTopics);
  expect(entries.map((e) => e.id).sort()).toEqual(
    scripts.episodes.map((e) => e.termId).sort(),
  );
  expect(
    existsSync('src/illustrations/scenes')
      ? readdirSync('src/illustrations/scenes').sort()
      : [],
  ).toEqual(entries.map((e) => e.id + '.mjs').sort());
  for (const entry of entries) {
    const script = scripts.episodes.find((s) => s.termId === entry.id)!;
    expect(entry.term).toBe(script.title);
    for (const voice of entry.voices) {
      expect(
        createHash('sha256')
          .update(voice.lines.map((l) => l.text).join(''))
          .digest('hex'),
      ).toBe(script.scriptSha256);
      expect(voice.lines[0].start).toBe(0);
      expect(voice.duration).toBe(voice.lines.at(-1)?.end);
    }
  }
});

it('wraps previous and next within the selected queue', () => {
  const ids = ['2,0', '0,1', '5,2'];
  expect(adjacent(ids, '2,0', -1)).toEqual([5, 2]);
  expect(adjacent(ids, '5,2', 1)).toEqual([2, 0]);
  moveId(ids, 0, -1);
  expect(ids[0]).toBe('2,0');
  moveId(ids, 2, -1);
  expect(adjacent(ids, '2,0', 1)).toEqual([5, 2]);
});

it('preserves playback position, favorites and playlists across a catalog migration', () => {
  const raw = JSON.stringify({
    voice: 'lingkai',
    q: 0,
    n: 0,
    saved: [0],
    recent: ['0,0'],
    positions: { '0,0': 7 },
    pos: 7,
    custom: [{ name: 'A', ids: ['0,0', '0,1'] }],
    playIds: ['0,0'],
  });
  const store = new Map([['concept-radio-v2', raw]]);
  vi.stubGlobal('localStorage', {
    getItem: store.get.bind(store),
    setItem: store.set.bind(store),
  });
  const legacy = [{ id: 'a', terms: ['one', 'gone'] }];
  const data = [
    { id: 'b' },
    { id: 'a', entries: [{ term: 'two' }, { term: 'one' }] },
  ];
  const state = restore(data, legacy);
  expect(state).toMatchObject({
    voice: 'Ryan',
    q: 1,
    n: 1,
    pos: 7,
    positions: { '1,1': 7 },
    recent: ['1,1'],
    saved: [1],
    playIds: ['1,1'],
    custom: [{ name: 'A', ids: ['1,1'] }],
  });
  expect(restore(data, legacy)).toEqual(state);
  expect(store.get('concept-radio-v2-backup')).toBe(raw);
});

it('round trips current data without reindexing', () => {
  const store = new Map();
  vi.stubGlobal('localStorage', {
    getItem: store.get.bind(store),
    setItem: store.set.bind(store),
  });
  save({ voice: 'Serena', pos: 20, playIds: ['5,6'], mode: '顺序播放' });
  expect(restore([], [])).toEqual({
    catalogVersion: 2,
    voice: 'Serena',
    pos: 20,
    playIds: ['5,6'],
    mode: '顺序播放',
  });
});

it('tracks the active recording when seeking between subtitle cues', () => {
  const scene = { alt: 'test', beats: [[1, 0.6]] as const, draw() {} };
  const episode = { duration: 8, cues: [{ start: 0 }, { start: 4 }] };
  expect(progressAt(scene, episode, 6)).toBeCloseTo(0.8);
  expect(progressAt(scene, episode, 2)).toBeCloseTo(0.3);
  expect(progressAt(scene, episode, 8)).toBe(1);
});
