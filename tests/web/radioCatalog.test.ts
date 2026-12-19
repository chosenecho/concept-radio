import { describe, it, expect } from 'vitest';
import catalog from '../../content/catalog/topics.json';
import recordings from '../../content/recordings/qwen.json';
describe('published radio catalog', () => {
  it('includes 20 topics and every one of 224 concepts with two recordings', () => {
    expect(catalog.disciplines).toHaveLength(20);
    expect(catalog.allTerms).toHaveLength(224);
    expect(new Set(catalog.allTerms.map((t) => t.id)).size).toBe(224);
    for (const t of catalog.allTerms) {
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
