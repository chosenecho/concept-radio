// Local diagnostic fixture. Never writes to public/ or a release build.
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mkdirSync, renameSync, readFileSync, writeFileSync, realpathSync } from 'node:fs';
import { relative, resolve, isAbsolute } from 'node:path';
import assert from 'node:assert/strict';

const root = resolve(import.meta.dirname, '../..');
const [folder, input = resolve(root, 'tests/mobile/tracks.json')] = process.argv.slice(2);
assert(folder, 'Specify a built test site under .vitest/');
const site = realpathSync(folder);
const inside = (dir, path) => {
  const rel = relative(dir, path);
  return rel && !rel.startsWith('..') && !isAbsolute(rel);
};
assert(inside(resolve(root, '.vitest'), site), 'Use an isolated .vitest/ site');
const out = resolve(site, 'm1b-chapters');
mkdirSync(out, { recursive: true });
assert(inside(site, realpathSync(out)));
const sha = data => createHash('sha256').update(data).digest('hex');
function ffmpeg(args, input) {
  const p = spawnSync('ffmpeg', ['-v', 'error', '-nostdin', ...args], {
    input, maxBuffer: 256 * 1024 * 1024, windowsHide: true,
  });
  if (p.error) throw p.error;
  assert.equal(p.status, 0, p.stderr.toString());
  return p.stdout;
}
const tracks = JSON.parse(readFileSync(input, 'utf8'));
assert(Array.isArray(tracks) && tracks.length > 0);
const pcm = [];
let samples = 0;
const rate = 24000;
const chapters = tracks.map(t => {
  const key = t.episodeId ?? t.id;
  const termId = t.termId ?? t.id;
  const revision = t.episodeId ? t.revision : '1.0.0';
  const url = t.url ?? t.audioUrl;
  assert(key && termId && revision && /^\/(audio|episodes)\/[\w./-]+\.mp3$/.test(url));
  const file = realpathSync(site + url);
  assert(inside(site, file));
  assert.equal(sha(readFileSync(file)), t.sha256, url);
  const bytes = ffmpeg(['-i', file, '-ac', '1', '-ar', String(rate), '-f', 's16le', '-']);
  assert(bytes.length > 0 && bytes.length % 2 === 0);
  pcm.push(bytes);
  const start = samples / rate;
  samples += bytes.length / 2;
  const end = samples / rate;
  if (t.seconds ?? t.duration) assert(Math.abs(end - start - (t.seconds ?? t.duration)) < 0.2, url);
  return { key, termId, revision, url, sha256: t.sha256, start, end };
});
assert.equal(new Set(chapters.map(c => c.key)).size, chapters.length);
const tmp = resolve(out, 'combined.tmp.mp3');
ffmpeg(['-f', 's16le', '-ar', String(rate), '-ac', '1', '-i', '-', '-codec:a', 'libmp3lame',
  '-b:a', '96k', '-y', tmp], Buffer.concat(pcm));
const bytes = readFileSync(tmp);
const sha256 = sha(bytes);
const name = sha256.slice(0, 16) + '.mp3';
const index = { version: 1, sha256, bytes: bytes.length, url: '/m1b-chapters/' + name, chapters };
renameSync(tmp, resolve(out, name));
writeFileSync(resolve(out, 'index.json'), JSON.stringify(index, null, 2));
console.log({ count: chapters.length, seconds: samples / rate, bytes: bytes.length, sha256 });
