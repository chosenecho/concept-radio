import './fixtures/install';
import './fixtures/single';
import { describe, expect, it } from 'vitest';
import { isValidSourceId, parseSession } from '../../src/app/App';
import {
  countCustomPlaylistTerms,
  exportPlaylistsToText,
  moveArrayItem,
  parseCustomPlaylists,
  parseImportedPlaylists,
  resolveCustomPlaylistTerms,
  summarizePlaylistScope,
  type CustomPlaylist,
} from '../../src/library/playlists';

describe('custom playlists module', () => {
  const samplePlaylist: CustomPlaylist = {
    id: 'pl-demo-1',
    name: '前端与计算机基础',
    disciplines: ['computing', 'frontend'],
    levels: [1, 2],
    order: 'discipline',
    createdAt: 1000,
    updatedAt: 1000,
  };

  it('resolves terms by discipline order and difficulty levels accurately', () => {
    const terms = resolveCustomPlaylistTerms(samplePlaylist);
    expect(terms.length).toBe(countCustomPlaylistTerms(samplePlaylist));
    expect(terms.length).toBeGreaterThan(0);

    let seenFrontend = false;
    for (const t of terms) {
      expect(['computing', 'frontend']).toContain(t.discipline);
      expect([1, 2]).toContain(t.level);
      if (t.discipline === 'frontend') seenFrontend = true;
      if (seenFrontend) expect(t.discipline).toBe('frontend');
    }
  });

  it('resolves terms by level-first order when order is "level"', () => {
    const terms = resolveCustomPlaylistTerms({
      ...samplePlaylist,
      order: 'level',
    });
    for (let i = 1; i < terms.length; i++) {
      expect(terms[i].level).toBeGreaterThanOrEqual(terms[i - 1].level);
    }
  });

  it('moves items safely without mutating the original array', () => {
    const orig = ['a', 'b', 'c'];
    expect(moveArrayItem(orig, 0, 2)).toEqual(['b', 'c', 'a']);
    expect(moveArrayItem(orig, 2, 1)).toEqual(['a', 'c', 'b']);
    expect(moveArrayItem(orig, -1, 1)).toEqual(['a', 'b', 'c']);
    expect(orig).toEqual(['a', 'b', 'c']);
  });

  it('round-trips export and import of custom playlists and validates malformed input', () => {
    const exported = exportPlaylistsToText([samplePlaylist]);
    const res = parseImportedPlaylists(exported);
    expect(res.error).toBeUndefined();
    expect(res.playlists).toHaveLength(1);
    expect(res.playlists[0].name).toBe(samplePlaylist.name);
    expect(res.playlists[0].disciplines).toEqual(samplePlaylist.disciplines);
    expect(res.playlists[0].levels).toEqual(samplePlaylist.levels);
    expect(res.playlists[0].order).toBe(samplePlaylist.order);
    expect(res.playlists[0].id).not.toBe(samplePlaylist.id);

    expect(parseImportedPlaylists('').error).toBeTruthy();
    expect(parseImportedPlaylists('{invalid').error).toBeTruthy();
    expect(parseImportedPlaylists('{"foo":1}').error).toBeTruthy();
    expect(parseImportedPlaylists('{"disciplines":["nonexistent"]}').error).toBeTruthy();
  });

  it('parses persisted playlists resiliently and ignores invalid entries', () => {
    const raw = JSON.stringify([
      samplePlaylist,
      { id: 'bad', name: '无效', disciplines: ['unknown-disc'], levels: [1], order: 'discipline' },
      'not-an-object',
    ]);
    const parsed = parseCustomPlaylists(raw);
    expect(parsed).toHaveLength(1);
    expect(parsed[0].id).toBe('pl-demo-1');
  });

  it('validates custom sourceId only when customPlaylistIds contains it', () => {
    const ids = new Set(['pl-demo-1']);
    expect(isValidSourceId('custom:pl-demo-1')).toBe(false);
    expect(isValidSourceId('custom:pl-demo-1', ids)).toBe(true);
    expect(isValidSourceId('custom:other', ids)).toBe(false);

    const session = parseSession({ sourceId: 'custom:pl-demo-1', termId: 'elec-vcr' }, ids);
    expect(session.sourceId).toBe('custom:pl-demo-1');
  });

  it('summarizes playlist scope into human-readable Chinese text', () => {
    expect(summarizePlaylistScope(samplePlaylist)).toBe('计算机与 AI、前端工程 · L1/L2');
  });
});
