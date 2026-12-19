import './fixtures/install';
import './fixtures/single';
import { describe, expect, it } from 'vitest';
import { input } from '../../src/episodes/builtin';
import { createCatalog, prepareEpisode } from '../../src/episodes/catalog';
import { termByIdMap } from '../../src/data';
import { restorePosition } from '../../src/episodes';
import type { SessionSnapshotV3 } from '../../src/library/types';

function sample() {
  const data = structuredClone(input);
  const first = data.episodes[0];
  const second = { ...first, episodeId: 'second', title: '同一概念的第二篇',
    termIds: [first.termId, 'econ-marginal'], sha256: '1'.repeat(64),
    audioUrl: '/episodes/second.1111111111111111.mp3' };
  data.episodes.push(second, { ...first, revision: 'older' });
  data.series.steps.unshift({ episodeId: second.episodeId, revision: second.revision, bridgeReason: '从第二篇开始' });
  return data;
}

describe('listening catalog', () => {
  it('uses the approved diagram part for each paragraph and keeps older episodes unchanged', () => {
    const data = sample();
    const e = data.episodes[0];
    const phases = ['core', 'flow', 'system'] as const;
    const parts = Array.from(new Set(e.cues.map(c => c.paragraph)), p => phases[Math.min(p, 2)]);
    e.diagramParts = parts;
    const c = createCatalog(data);
    expect(c.resolveListeningTerm(e.episodeId)?.stages.map(s => s.highlightPart)).toEqual(parts);
    expect(c.resolveListeningTerm('second')?.stages.every(s => s.highlightPart === 'core')).toBe(true);
    expect(() => prepareEpisode({ ...e, diagramParts: parts.slice(1) })).toThrow(/diagram/);
    const invalid = JSON.parse(JSON.stringify(e));
    invalid.diagramParts[0] = 'invalid';
    expect(() => prepareEpisode(invalid)).toThrow(/diagram/);
  });
  it('distinguishes a term, ordered episodes, secondary concepts and exact revisions', () => {
    const data = sample();
    const c = createCatalog(data);
    const first = data.episodes[0];
    expect(c.resolveListeningTerm(first.termId)).toBe(termByIdMap.get(first.termId));
    expect(c.episodesForTerm(first.termId).map(e => e.episodeId)).toEqual(['second', first.episodeId]);
    expect(c.episodesForTerm('econ-marginal')[0].episodeId).toBe('second');
    expect(c.resolveListeningTerm('second')?.term).toBe('同一概念的第二篇');
    expect(c.approvedSeries.steps[0].termId).toBe(first.termId);
    expect(c.getEpisode(first.episodeId)?.revision).toBe(first.revision);
    expect(c.getEpisode(first.episodeId, 'missing')).toBeUndefined();
    const archived = c.resolveListeningTerm(first.episodeId, 'older')!;
    const saved = { currentTermId: first.termId, episodeId: first.episodeId, contentVersion: 'older',
      cueId: first.cues[1].id, cueOffsetSec: .3 } as SessionSnapshotV3;
    expect(restorePosition(archived, saved)?.currentTimeSec).toBeCloseTo(first.cues[1].start + .3);
    expect(restorePosition(c.resolveListeningTerm(first.episodeId)!, saved)).toBeNull();
    expect(restorePosition(c.resolveListeningTerm('second')!, saved)).toBeNull();
    expect(restorePosition(archived, { ...saved, cueOffsetSec: -1 })).toBeNull();
  });

  it('keeps alternates off the default route and respects authored cuts', () => {
    const data = sample();
    data.alternates.push(data.series.steps.shift()!);
    const e = data.episodes[0];
    e.cues = e.cues.map(c => ({ ...c, text: c.text.replace(/。$/, '') }));
    const c = createCatalog(data);
    expect(c.approvedSeries.steps).toHaveLength(1);
    expect(c.alternates[0].episodeId).toBe('second');
    expect(c.episodesForTerm(e.termId)).toHaveLength(2);
    expect(c.resolveListeningTerm(e.episodeId)?.episode?.cues).toEqual(e.cues);
  });

  it('rejects invalid metadata, sources, gaps, collisions and unselected content', () => {
    const e = input.episodes[0];
    for (const patch of [
      { approval: 'draft' }, { quality: 'unchecked' }, { titleMode: 'embedded' },
      { duration: e.duration + 1 }, { audioUrl: '/wrong.mp3' }, { termIds: [e.termId, 'nonexistent'] },
      { sources: [] }, { sources: [{ title: '危险链接', url: 'javascript:alert(1)' }] },
      { cues: [{ ...e.cues[0], start: 0.1 }, ...e.cues.slice(1)] },
    ]) {
      expect(() => prepareEpisode({ ...e, ...patch } as typeof e)).toThrow();
    }
    for (const mutate of [
      (d: typeof input) => d.episodes.push(d.episodes[0]),
      (d: typeof input) => d.series.steps.push(d.series.steps[0]),
      (d: typeof input) => d.series.steps.shift(),
      (d: typeof input) => d.episodes.pop() && d.episodes.pop(),
      (d: typeof input) => { d.series.steps[0].revision = 'unknown'; },
      (d: typeof input) => { d.series.steps[1].bridgeReason = ''; },
    ]) {
      const data = sample();
      mutate(data);
      expect(() => createCatalog(data)).toThrow();
    }
  });
});
