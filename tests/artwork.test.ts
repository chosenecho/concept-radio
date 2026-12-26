import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { posters, postersLight } from '../src/app/posters';
import { symbol } from '../src/app/symbols';

const topics: { id: string; concepts: string[] }[] = readdirSync('content/topics')
  .filter((name) => name.endsWith('.json'))
  .map((name) => JSON.parse(readFileSync('content/topics/' + name, 'utf8')))
  .filter(({ id }) => id <= 'TP-029');

it('provides separate light and dark vector covers for all three batches', () => {
  const covers = new Set<string>();
  expect(topics).toHaveLength(29);
  expect(Object.keys(postersLight)).toEqual(Object.keys(posters));
  for (const { id } of topics) {
    for (const src of [posters[id], postersLight[id]]) {
      expect(src).toMatch(/^data:image\/svg\+xml,/);
      expect(covers.has(src), id).toBe(false);
      covers.add(src);
      const svg = decodeURIComponent(src);
      expect(svg).toContain('viewBox="0 0 320 200"');
      expect(svg).not.toMatch(/NaN|undefined|<text|<image/);
    }
  }
});

it('gives each of the first 174 concepts a distinct symbol, including unpublished ones', () => {
  const paths = new Map<string, string>();
  for (const { id: topic, concepts } of topics) {
    for (const id of concepts) {
      const markup = symbol(id, topic, 'concept-thumb');
      expect(markup).toContain(`data-topic="${topic}"`);
      expect(markup).toContain('viewBox="0 0 24 24"');
      const path = markup.match(/<path d="([^"]+)"/)?.[1];
      expect(path, id).toBeTruthy();
      if (paths.has(id)) expect(path).toBe(paths.get(id));
      paths.set(id, path!);
    }
  }
  expect(paths.size).toBe(174);
  expect(new Set(paths.values()).size).toBe(paths.size);
});
