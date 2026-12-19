// Independent local checks on draft scripts and the worker's six returned files.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { loadCatalog } from '../catalog/export-catalog.mjs';

const hash = data => createHash('sha256').update(data).digest('hex');
const read = f => JSON.parse(readFileSync(f, 'utf8'));
const catalog = await loadCatalog();
const drafts = ['confirmation-bias', 'switching-costs', 'network-effect', 'externality'];
const review = readFileSync('content/short-05/review.md', 'utf8');
let lines = 0;
for (const key of drafts) {
  const script = read('.vitest/short-05/' + key + '.script.json');
  assert.equal(script.episodeId, key);
  assert.equal(catalog.filter(c => c.id === script.termId).length, 1);
  const text = readFileSync('content/short-05/' + key + '.txt', 'utf8').trim();
  const cues = text.split(/\r?\n\s*\r?\n/).flatMap((p, paragraph) =>
    p.split(/\r?\n/).map((line, i) => ({id: key + '-v1-' + paragraph + '-' + i, paragraph, text: line.trim()})));
  assert.deepEqual(script.cues, cues);
  assert.equal(hash(cues.map(c => c.text).join('')), script.scriptSha256);
  assert(review.includes(script.scriptSha256));
  assert(!script.approval && !script.audioUrl);
  lines += cues.length;
}
assert.equal(lines, 31);
console.log('4 draft scripts, 31 cues, no new approved recording');

const site = process.argv[2];
const { chapters } = read(join(site, 'm1b-chapters/index.json'));
const batch = read('.vitest/production-worker/report.json');
assert.equal(batch.length, 6);
assert.equal(chapters.length, 6);
for (const [i, t] of chapters.entries()) {
  const x = batch[i];
  assert.equal(x.key, t.key);
  assert.equal(x.source, t.sha256);
  const file = join('.vitest/production-worker/output', t.sha256 + '.mp3');
  assert.equal(hash(readFileSync(file)), x.sha256);
  const pcm = execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-xerror', '-i', file,
    '-ac', '1', '-ar', '22050', '-f', 's16le', '-'], {maxBuffer: 8 * 1024 * 1024});
  assert(Math.abs(pcm.length / 44100 - (t.end - t.start)) < .1);
  assert(Math.abs(Number(x.stats.input_i) + 16) <= 1 && Number(x.stats.input_tp) <= 0);
}
console.log('6 remote derivatives: source and result hashes, recorded loudness and decoded durations verified');
