import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { posters, postersLight } from '../src/app/posters';
import { symbol } from '../src/app/symbols';
import { palettes, paths, scenes } from '../src/app/art04/index.js';

const topics: { id: string; concepts: string[] }[] = readdirSync('content/topics')
  .filter((name) => name.endsWith('.json'))
  .map((name) => JSON.parse(readFileSync('content/topics/' + name, 'utf8')))
  .filter(({ id }) => id <= 'TP-100');

// Validate planned assets even while scripts are still being reviewed.
const fourth = Array.from({ length: 71 }, (_, i) => ({
  id: 'TP-' + String(i + 30).padStart(3, '0'),
  concepts: Array.from({ length: 6 }, (_, j) =>
    'CR-' + String(i * 6 + 175 + j).padStart(4, '0'),
  ),
}));
const all = [...topics.filter(({ id }) => id <= 'TP-029'), ...fourth];

it('matches fourth-batch palettes, scenes and paths to the reviewed order', () => {
  const ids = fourth.map(({ id }) => id);
  expect(Object.keys(palettes).sort()).toEqual(ids);
  expect(Object.keys(scenes).sort()).toEqual(ids);
  expect(Object.keys(paths).sort()).toEqual(fourth.flatMap((t) => t.concepts));
  for (const t of topics.filter(({ id }) => id >= 'TP-030')) {
    expect(t.concepts).toEqual(fourth.find(({ id }) => t.id === id)?.concepts);
  }
  for (const id of ids) {
    for (const colors of [palettes[id].light, palettes[id].dark]) {
      expect(colors).toHaveLength(6);
      for (const color of colors) expect(color).toMatch(/^#[\da-f]{6}$/i);
    }
  }
});

it('provides separate light and dark vector covers for 100 topics', () => {
  const covers = new Set<string>();
  expect(all).toHaveLength(100);
  expect(Object.keys(postersLight)).toEqual(Object.keys(posters));
  for (const { id } of all) {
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

it('gives all 600 concepts a distinct symbol, including unpublished ones', () => {
  const paths = new Map<string, string>();
  for (const { id: topic, concepts } of all) {
    for (const id of concepts) {
      const markup = symbol(id, topic, 'concept-thumb');
      expect(markup).toContain(`data-topic="${topic}"`);
      expect(markup).toContain('viewBox="0 0 24 24"');
      if (topic >= 'TP-030') expect(markup).toContain('--symbol-ink:light-dark(');
      const path = markup.match(/<path d="([^"]+)"/)?.[1];
      expect(path, id).toBeTruthy();
      if (paths.has(id)) expect(path).toBe(paths.get(id));
      paths.set(id, path!);
    }
  }
  expect(paths.size).toBe(600);
  expect(new Set(paths.values()).size).toBe(paths.size);
});
