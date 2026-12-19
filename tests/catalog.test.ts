import { describe, it, expect } from 'vitest';
import { terms } from '../src/app/catalog';
import catalog from '../content/catalog.json';
import { recordings } from '../src/app/catalog';
describe('published radio catalog', () => {
  it('matches the catalog and provides both voices for every concept', () => {
    expect(Object.keys(recordings).sort()).toEqual(
      terms.map((t) => t.id).sort(),
    );
    expect(terms).toHaveLength(catalog.totalEpisodes);
    expect(new Set(terms.map((t) => t.id)).size).toBe(catalog.totalEpisodes);
    for (const t of terms) {
      const pair = recordings[t.id as keyof typeof recordings];
      expect(pair).toHaveLength(2);
      expect(new Set(pair.map((r) => r.voice))).toEqual(
        new Set(['Ryan', 'Serena']),
      );
      for (const r of pair) {
        let index = 0,
          last = 0;
        expect(r.ends).toHaveLength(t.stages.length);
        t.stages.forEach((stage, i) => {
          let length = 0;
          r.ends[i].forEach((end) => {
            expect(end).toBeGreaterThan(last);
            last = end;
            length += r.lengths[index++];
          });
          expect(length).toBe(Array.from(stage.spoken).length);
        });
        expect(index).toBe(r.lengths.length);
      }
    }
  });
});
