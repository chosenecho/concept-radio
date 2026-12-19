// Low-level diagnostic only. It never replaces the production queue or audio.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const site = resolve(import.meta.dirname, '../../.vitest/m0-mobile/site');
const manifest = JSON.parse(readFileSync(resolve(site, 'manifest-m0.json'), 'utf8'));
const full = process.argv.includes('--full');
const tracks = full ? manifest.tracks : manifest.tracks.slice(2, 6);
let cursor = 0;
const chapters = tracks.map(({ id, url, seconds, sha256 }) => {
  const path = site + url;
  assert.equal(createHash('sha256').update(readFileSync(path)).digest('hex'), sha256);
  const start = cursor;
  cursor += seconds;
  return { id, url, start, seconds };
});
execFileSync('ffmpeg', ['-nostdin', '-loglevel', 'error', '-y',
  ...tracks.flatMap(t => ['-i', site + t.url]),
  '-filter_complex', tracks.map((_, i) => '[' + i + ':a]').join('') +
    'concat=n=' + tracks.length + ':v=0:a=1[out]',
  '-map', '[out]', '-c:a', 'libmp3lame', '-b:a', '96k', resolve(site, 'chapters.mp3')]);
const index = { build: manifest.build, chapters, seconds: cursor, full };
writeFileSync(resolve(site, 'chapters.json'), JSON.stringify(index, null, 2));
const html = readFileSync(resolve(import.meta.dirname, 'chapters.html'), 'utf8');
writeFileSync(resolve(site, 'chapters.html'), html);
console.log('Open /chapters.html on the test origin.', index);
