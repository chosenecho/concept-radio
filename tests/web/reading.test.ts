import './fixtures/install';
import './fixtures/single';
import { afterEach, expect, it, vi } from 'vitest';
import { allTerms } from '../../src/data/terms';
import { loadReadings, separateReadings } from '../../src/data/reading';

afterEach(() => vi.unstubAllGlobals());

it('evicts a readable but incomplete discipline file before retry', async () => {
  const fetchMock = vi.fn()
    .mockResolvedValueOnce(Response.json({ b: { deconstruct: ['B'] } }))
    .mockResolvedValueOnce(Response.json({ a: { deconstruct: ['A'] } }));
  vi.stubGlobal('fetch', fetchMock);
  await expect(loadReadings('partial', 'a')).rejects.toThrow('Missing reading');
  expect((await loadReadings('partial', 'a')).a.deconstruct).toEqual(['A']);
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

it('round-trips every term and preserves the initial playback fields', () => {
  const { core, groups } = separateReadings(allTerms);
  expect(groups.size).toBe(24);
  expect(core).toHaveLength(allTerms.length);
  core.forEach((term, i) => {
    const notes = groups.get(term.discipline)![term.id];
    expect(term.stages).toEqual(allTerms[i].stages);
    expect(JSON.parse(JSON.stringify({ ...term, ...notes }))).toEqual(allTerms[i]);
  });
});

it('coalesces loads and allows retry after a failed or invalid response', async () => {
  const fetchMock = vi.fn()
    .mockResolvedValueOnce(new Response(null, { status: 404 }))
    .mockResolvedValueOnce(Response.json({ bad: { deconstruct: [42] } }))
    .mockResolvedValueOnce(Response.json({ a: { deconstruct: ['内容'] } }));
  vi.stubGlobal('fetch', fetchMock);
  await expect(loadReadings('test')).rejects.toThrow();
  await expect(loadReadings('test')).rejects.toThrow();
  const request = loadReadings('test');
  expect(loadReadings('test')).toBe(request);
  expect((await request).a.deconstruct).toEqual(['内容']);
  expect(fetchMock).toHaveBeenCalledTimes(3);
});
