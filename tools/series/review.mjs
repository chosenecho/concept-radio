// Record a single explicit internal listening decision. Never infer it from audio metrics.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkReviewed, editorialRows } from './series.mjs';

const [batch, episodeId, heardSha, origin, note] = process.argv.slice(2);
assert.equal(process.argv.length, 7, 'Expected short-NN episode-id heard-sha256 production-id listening-note');
const rows = editorialRows(batch);
const row = rows.find(r => r.episodeId === episodeId);
assert(row && note.trim().length >= 12 && !/[\r\n]/.test(note));
assert(/^[a-f0-9]{64}$/.test(heardSha));
const xpu = /^xpu\/[a-z0-9-]+-[a-z0-9_]{8}$/.test(origin);
assert(xpu || /^(worker|batch)\/\d{8}-\d{6}-[a-f0-9]{6}$/.test(origin));
const dir = xpu ? join('.vitest/m3-lead', origin) :
  join(origin.startsWith('batch/') ? '.vitest/m3-lead/worker/results' : '.vitest/m3-worker/results', origin.split('/')[1]);
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const sha = data => createHash('sha256').update(data).digest('hex');
const staged = join('.vitest', batch);
const track = read(join(staged, episodeId + '.json'));
assert.equal(track.sha256, heardSha);
assert.equal(sha(readFileSync(join(staged, episodeId + '.mp3'))), heardSha);
assert.equal(sha(readFileSync(join(dir, episodeId + '.mp3'))), heardSha);
assert.equal(sha(track.cues.map(c => c.text).join('')), track.scriptSha256);
assert.deepEqual(track.cues, read(join(dir, episodeId + '.json')).cues);
const backend = xpu ? 'CPU GPT+Wav2Vec2Bert Intel XPU diffusion+vocoder' : 'AMD RX 7800 XT ROCm';
if (xpu) {
  const clips = read(join(dir, 'clips.json'));
  for (const cue of track.cues) {
    assert.equal(clips[cue.id].seed, 122);
    assert.equal(clips[cue.id].text, cue.text);
  }
} else {
  const log = read(join(dir, 'summary.json'));
  assert.equal(log.version.seed, 122);
  assert.equal(log.version.precision, 'fp32');
  assert.equal(log.mp3 ?? log.episodes.find(e => e.episodeId === episodeId)?.sha256, heardSha);
}
const review = {
  approval: 'approved', quality: 'checked', sha256: heardSha, scriptSha256: track.scriptSha256,
  sheetSha256: sha(JSON.stringify(track)), metadataSha256: row.metadataSha256,
  voice: 'A / lossless-radio-host.wav',
  parameters: 'IndexTTS2.5 ZH FP32 seed=122 duration_factor=1.0 num_beams=3 diffusion_steps=25 interval_silence=250ms ' +
    backend + ' gap=250/540ms no title mono 22050Hz MP3 128kbps',
  sources: row.sources, origin, listening: { reviewer: 'AI', scope: 'internal', note },
};
checkReviewed(row, track, review);
const path = join('content', batch, 'approval.json');
const prior = existsSync(path) ? read(path) : { scope: 'internal', episodes: {} };
assert.equal(prior.scope, 'internal');
if (prior.episodes[episodeId]) assert.deepEqual(prior.episodes[episodeId], review, 'Preserve existing review');
prior.episodes[episodeId] = review;
assert(Object.keys(prior.episodes).every(id => rows.some(r => r.episodeId === id)));
prior.episodes = Object.fromEntries(rows.flatMap(({episodeId: id}) =>
  prior.episodes[id] ? [[id, prior.episodes[id]]] : []));
writeFileSync(path, JSON.stringify(prior, null, 2) + '\n');
console.log(batch, episodeId, heardSha, Object.keys(prior.episodes).length, '/', rows.length);
