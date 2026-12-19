// Local-only integration gate. Run from the repository root with Node 24 and Python 3.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { loadCatalog } from '../../tools/catalog/export-catalog.mjs';
import { AUDIO_STAGE_STARTS, AUDIO_SENTENCE_TIMINGS } from '../../src/data/audioTimings.ts';
import playlist from '../mobile/tracks.json' with { type: 'json' };
import titles from '../../src/data/recording-titles.json' with { type: 'json' };

const sha = (data) => createHash('sha256').update(data).digest('hex');
const fileHash = (path) => sha(readFileSync(path));
const rows = await loadCatalog();
const ids = rows.map(r => r.id);
const recordings = rows.filter(r => r.recorded);
const audioIds = recordings.map(r => r.id).sort();
const expected = new Set(ids);
assert.equal(ids.filter(id => id !== 'psy-survivorship-bias').length, 296, 'M0 frozen baseline');
assert.equal(rows.find(row => row.id === 'psy-survivorship-bias')?.discipline, 'psychology');
assert.equal(expected.size, ids.length);
assert.equal(new Set(rows.map(r => r.discipline)).size, 24);
assert.equal(recordings.length, 85);
for (const map of [titles, AUDIO_STAGE_STARTS, AUDIO_SENTENCE_TIMINGS]) {
  assert.deepEqual(Object.keys(map).sort(), audioIds);
}

function preflight(script) {
  return JSON.parse(execFileSync('python', ['tools/audio/' + script + '.py', '--json'], {
    env: { ...process.env, PYTHONUTF8: '1', MINIMAX_API_KEY: '' },
    maxBuffer: 16 * 1024 * 1024, encoding: 'utf8',
  }));
}
const assets = ['src/data/audioTimings.ts', 'public/audio/manifest.json', 'public/audio/manifest-v2.json',
  ...recordings.map(r => 'public' + r.audioUrl)];
const before = assets.map(fileHash);
const summary = {};
for (const script of ['generate_audio', 'generate_audio_local', 'align_audio_qwen', 'extract_audio_timings']) {
  const plan = preflight(script);
  assert.deepEqual(plan.ids, ids, script);
  if (plan.jobs) {
    const { legacyUnverified, cached, filtered, limited } = plan.skipped;
    assert.deepEqual(legacyUnverified.sort(), audioIds);
    assert.deepEqual(filtered.concat(limited), []);
    assert.deepEqual([...cached, ...plan.jobs.map(j => j.id)].sort(),
      rows.filter(r => !r.recorded).map(r => r.id).sort());
    assert(plan.blockers.every(s => !/manifest|孤立|独立题头/.test(s)), plan.blockers.join(', '));
    summary[script] = { pending: plan.jobs.length, cached: cached.length, characters: plan.characters,
      readinessIssues: plan.blockers.length };
  } else {
    assert.deepEqual(plan.tracks.map(t => t.id).sort(), audioIds);
    for (const t of plan.tracks) assert.equal(t.titleMode, titles[t.id]);
    summary[script] = { recordings: plan.tracks.length };
  }
}
assert.deepEqual(assets.map(fileHash), before, 'Preflight wrote published assets');
for (const row of recordings) {
  const timing = AUDIO_SENTENCE_TIMINGS[row.id];
  assert.deepEqual(timing.map(s => s.length), row.sentences.map(s => s.length), row.id);
  const starts = AUDIO_STAGE_STARTS[row.id];
  assert.equal(starts.length, timing.length, row.id);
  assert.equal(starts[0], 0, row.id);
  assert(starts.every((x, i) => Number.isFinite(x) && (!i || starts[i-1] < x)), row.id);
  const spans = timing.flat();
  if (row.titleMode === 'embedded') {
    assert(spans[0][0] >= 0.25, row.id + ': missing recorded title interval');
  }
  assert(spans.every(([a,b],i) => Number.isFinite(b) && a >= 0 && b > a && (!i || a >= spans[i-1][1])), row.id);
}
assert.equal(AUDIO_SENTENCE_TIMINGS['econ-comparative-advantage'][0][0][0], 1.76);
assert.equal(playlist.length, 33);
assert.equal(new Set(playlist.map(t => t.id)).size, playlist.length);
const seconds = playlist.reduce((total, t) => {
  assert.equal(recordings.find(r => r.id === t.id)?.audioUrl, t.url);
  assert.equal(fileHash('public' + t.url), t.sha256);
  return total + t.seconds;
}, 0);
assert(seconds >= 1500);
console.log(JSON.stringify({ catalog: ids.length, recorded: audioIds.length,
  playlist: playlist.length, seconds: +seconds.toFixed(3), ...summary }, null, 2));
