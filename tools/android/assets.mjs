import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { isAbsolute, join, relative } from 'node:path';
import { digest, reference } from '../android-catalog/reference.mjs';

const [mode, source, out] = process.argv.slice(2);
assert(source && out, 'Expected six|long|series SITE ASSETS');
const site = realpathSync(source);
const rows = await reference(mode, site);
const playback = [];
mkdirSync(out, { recursive: true });
const tracks = rows.map(({ chapter, title, durationMs, reading }, index) => {
  const { key, termId, revision, sha256, url } = chapter;
  const file = realpathSync(join(site, url));
  const local = relative(site, file);
  assert(local && !local.startsWith('..') && !isAbsolute(local), 'Audio outside Web site');
  const audio = readFileSync(file);
  assert.equal(digest(audio), sha256, 'Source recording mismatch: ' + key);
  const path = 'track-' + String(index).padStart(2, '0') + '.mp3';
  writeFileSync(join(out, path), audio, { flag: 'wx' });
  // Keep this order and field list stable for existing SharedPreferences.
  const track = { key, termId, title, revision, path, sha256, durationMs };
  playback.push(track);
  return { ...track, ...reading };
});
const version = mode + '-' + digest(JSON.stringify(playback)).slice(0,16);
writeFileSync(join(out, 'queue.json'), JSON.stringify({ version, tracks }), { flag: 'wx' });
console.log(version, tracks.length, 'tracks', rows.at(-1).chapter.end, 's');
