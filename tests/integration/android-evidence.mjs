// Audit two archived stalls and a separate preloaded control. Verifying the
// reproduction must never turn a failed individual-playback report green.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { analyze } from '../emulator/single-long.mjs';

const [longFile, probeFile, controlFile, site] = process.argv.slice(2);
const read = f => JSON.parse(readFileSync(f, 'utf8'));
const digest = f => createHash('sha256').update(readFileSync(f)).digest('hex');
const long = read(longFile);
const short = read(probeFile);
const control = read(controlFile);
assert.equal(long.mode, 'single-long');
assert.equal(short.mode, 'single-probe');
assert.equal(control.mode, 'six-blob');
assert.deepEqual(long.index, short.index);
for (const r of [long, short, control]) {
  assert.equal(r.stage, 'analyze');
  assert(r.power.filter(p => p.state === 'Asleep').length >= 2);
  assert.equal(r.hidden.visibility, 'hidden');
  assert.equal(r.visible.visibility, 'visible');
  assert.equal(r.hidden.rate, 1);
  assert.equal(r.visible.rate, 1);
  assert(!r.trace.events.some(e => e.type === 'seeking'));
  assert(Math.abs(r.hiddenSeconds - (r.visible.at - r.hidden.at) / 1000) < .001);
}
for (const r of [long, short]) {
  const [first, second] = r.index.chapters;
  const { events } = r.trace;
  assert.equal(r.passed, false);
  assert(r.hiddenSeconds >= (r === long ? 1200 : 100));
  assert(r.hidden.src.endsWith(first.url));
  assert(r.hidden.time < 5);
  const end = events.find(e => e.type === 'ended' && e.src.endsWith(first.url));
  assert(end && end.at > r.hidden.at);
  const attempts = events.filter(e => e.at > end.at && e.at < r.visible.at && e.src?.endsWith(second.url));
  const play = attempts.find(e => e.type === 'play');
  const stalled = attempts.find(e => e.type === 'stalled');
  const pause = attempts.find(e => e.type === 'pause');
  assert(play && stalled && pause && play.at <= stalled.at && stalled.at <= pause.at);
  assert(!attempts.some(e => e.type === 'playing' || e.time > 0));
  assert(r.visible.paused && r.visible.time === 0);
  assert.equal(r.settled.session.currentTermId, second.termId);
  assert.equal(r.settled.session.currentTimeSec, 0);
  assert(Math.abs((first.end - r.hidden.time) - r.advanced) < .01);
  console.log(r.mode, 'FAIL reproduced', r.hiddenSeconds, r.advanced, 'pause after ms', pause.at - play.at);
}
assert.equal(analyze(long).count, 0);
const index = read(join(site, 'm1b-chapters/index.json'));
assert.deepEqual(control.index, index);
assert.equal(digest(join(site, index.url)), index.sha256);
for (const chapter of index.chapters) assert.equal(digest(join(site, chapter.url)), chapter.sha256);
assert.equal(control.actualBlob.sha256, index.sha256);
assert.equal(control.actualBlob.bytes, index.bytes);
assert.equal(control.passed, true);
assert.equal(control.trace.events.filter(e => e.type === 'play').length, 1);
assert.equal(control.hidden.src, control.visible.src);
assert(control.visible.src.startsWith('blob:'));
assert(control.hidden.time < index.chapters[0].end);
assert(control.visible.time >= index.chapters[5].start && control.visible.time < index.chapters[5].end);
assert.equal(control.settled.session.episodeId, index.chapters[5].key);
assert.equal(control.settled.session.contentVersion, index.chapters[5].revision);
assert(Math.abs(control.sessionDelta) <= 3 && Math.abs(control.lag) <= 2);
console.log(control.mode, 'PASS', control.hiddenSeconds, control.advanced, control.sessionDelta);
