// Local listening samples only. Keep these out of both release and playback catalogs.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

const mixes = {
  bookstore: ['mental-model', 'conways-law', 'goodharts-law'],
  bakery: ['economies-of-scale', 'shortage', 'inflation'],
};
const base = resolve('.vitest/radio-internal');
const run = process.argv[2];
assert.match(run, /^run-[a-zA-Z0-9_-]+$/);
const source = join(base, run);
const catalog = JSON.parse(readFileSync(join(source, 'input/catalog.json'), 'utf8'));
assert.equal(catalog.scope, 'internal');
const out = mkdtempSync(join(base, 'daily-'));
console.log(out);
for (const [name, ids] of Object.entries(mixes)) {
  const dir = join(out, name);
  const tracks = join(dir, 'site/episodes');
  mkdirSync(tracks, { recursive: true });
  mkdirSync(join(dir, 'input'));
  const episodes = ids.map(id => {
    const entries = catalog.episodes.filter(e => e.episodeId === id);
    assert.equal(entries.length, 1, id);
    const [ep] = entries;
    assert.match(ep.audioUrl, /^\/episodes\/[\w.-]+\.mp3$/);
    const file = basename(ep.audioUrl);
    copyFileSync(join(source, 'site/episodes', file), join(tracks, file));
    return ep;
  });
  // The existing exporter validates approval, quality, audio hashes and decoded length.
  writeFileSync(join(dir, 'input/catalog.json'), JSON.stringify({
    scope: catalog.scope, sourceRun: run, sourceVersion: catalog.version, episodes,
  }));
  execFileSync(process.execPath, ['tests/integration/listen.mjs', dir],
    { windowsHide: true, stdio: 'inherit' });
}
