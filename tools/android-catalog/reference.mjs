import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createServer } from 'vite';
import { loadCatalog } from '../catalog/export-catalog.mjs';

const root = resolve(import.meta.dirname, '../..');
export const read = file => JSON.parse(readFileSync(file, 'utf8'));
export const digest = data => createHash('sha256').update(data).digest('hex');

// Web builds with the review package present have a second, independent copy
// of the selected content. Compare the entire selection, including its order.
async function approvedOrder(site) {
  const order = read(join(site, '../chapter-order.json'));
  assert(Array.isArray(order) && order.length, 'Empty chapter order');
  const input = join(site, '../input');
  if (existsSync(input)) {
    const compiled = JSON.parse(execFileSync(process.execPath, [
      join(root, 'tools/catalog/catalog.mjs'), 'compile', input,
    ], { maxBuffer: 128 * 1024 * 1024, windowsHide: true }));
    assert.equal(compiled.scope, 'internal', 'Expected approved internal catalog');
    const steps = compiled.series.steps;
    assert.equal(order.length, steps.length, 'Review package count mismatch');
    for (const [i, step] of steps.entries()) {
      const selected = compiled.episodes.find(e =>
        e.episodeId === step.episodeId && e.revision === step.revision);
      assert.deepEqual(order[i], selected, 'Review package mismatch at ' + i);
    }
  } else {
    // A portable, compiled-only handoff still uses the Web parser. The
    // supplied order is the trust anchor in this case, not proof of review.
    const server = await createServer({ root, configFile: false, appType: 'custom',
      logLevel: 'silent', optimizeDeps: { noDiscovery: true, entries: [] },
      server: { middlewareMode: true, hmr: false, watch: null } });
    try {
      const { prepareEpisode } = await server.ssrLoadModule('/src/episodes/catalog.ts');
      for (const item of order) {
        const e = prepareEpisode(item);
        assert(!e.episodeId.startsWith('fixture-'), 'Engineering excerpt');
        assert.equal(digest(e.cues.map(c => c.text).join('')), e.scriptSha256, 'Script mismatch');
        assert.deepEqual(item.sources, e.sources, 'Unexpected source fields');
        assert.deepEqual(item.cues, e.cues, 'Unexpected cue fields');
      }
    } finally {
      await server.close();
    }
  }
  return order;
}

export async function reference(mode, site) {
  assert(['six', 'long', 'series'].includes(mode), 'Unknown queue mode');
  const index = read(join(site, 'm1b-chapters/index.json'));
  const chapters = index.chapters;
  assert.equal(index.version, 1, 'Unsupported Web index');
  assert(Array.isArray(chapters) && chapters.length, 'Empty Web index');
  if (mode !== 'series') assert.equal(chapters.length, mode === 'six' ? 6 : 33, 'Wrong chapter count');
  assert.equal(new Set(chapters.map(c => c.key)).size, chapters.length, 'Repeated key');
  assert.equal(new Set(chapters.map(c => c.sha256)).size, chapters.length, 'Repeated recording');
  const legacy = mode === 'long';
  const order = legacy ? read(join(root, 'tests/mobile/tracks.json')) : await approvedOrder(site);
  assert.equal(order.length, chapters.length, 'Web index and chapter order differ');
  const terms = legacy ? new Map((await loadCatalog()).map(t => [t.id, t])) : null;
  return chapters.map((c, i) => {
    const e = order[i];
    const term = terms?.get(e.id);
    const seconds = legacy ? e.seconds : e.duration;
    assert.equal(c.start, i ? chapters[i - 1].end : 0, 'Chapter gap at ' + i);
    assert(Number.isFinite(c.end) && c.end > c.start && Math.abs(c.end - c.start - seconds) <= .0011,
      'Chapter duration mismatch at ' + i);
    assert.equal(c.key, legacy ? e.id : e.episodeId);
    assert.equal(c.termId, legacy ? e.id : e.termId);
    assert.equal(c.revision, legacy ? '1.0.0' : e.revision);
    assert.equal(c.sha256, e.sha256);
    assert.equal(c.url, legacy ? e.url : e.audioUrl);
    if (legacy) assert.equal(term.audioUrl, c.url);
    const title = legacy ? term.term : e.title;
    assert(title?.trim());
    // The Web transport decodes at 24 kHz. Its sample-derived boundary can
    // round a millisecond away from the reviewed duration at 22.05 kHz.
    const durationMs = Math.round(1000 * (mode === 'series' ? seconds : c.end - c.start));
    assert(durationMs > 0 && durationMs <= 2147483647, 'Unsupported duration');
    if (!legacy) {
      assert.equal(Math.round(e.cues.at(-1).end * 1000), durationMs, 'Reading would be hidden on Android');
      assert(e.cues.every(cue => Math.round(cue.start * 1000) < Math.round(cue.end * 1000)),
        'Android cue shorter than one tick');
    }
    return { chapter: c, title, durationMs, reading: legacy ? {} :
      { cues: e.cues, sources: e.sources, deconstruct: e.deconstruct } };
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const rows = await reference(process.argv[2], resolve(process.argv[3]));
  process.stdout.write(JSON.stringify(rows.map(r => r.title)));
}
