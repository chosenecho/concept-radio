import assert from 'node:assert/strict';
import test from 'node:test';
import { analyze } from './single-long.mjs';

// Run explicitly with node --test. Keep these synthetic cases out of Vitest discovery.
function recording() {
  const tracks = Array.from({ length: 6 }, (_, i) => ({
    id: 'e' + i, url: '/audio/' + i + '.mp3', sha256: 'hash' + i,
  }));
  const chapters = tracks.map((t, i) => ({ ...t, termId: t.id, start: i * 240, end: (i + 1) * 240 }));
  const events = [];
  const add = (type, i, at, time, visibility = 'hidden') => events.push({
    type, src: 'http://10.0.2.2:4178' + tracks[i].url, at, time, rate: 1, duration: 240,
    paused: type === 'ended', visibility,
  });
  add('button', 0, 0, 0, 'visible');
  add('play', 0, 10, 0, 'visible');
  add('playing', 0, 50, 0, 'visible');
  add('visibilitychange', 0, 1050, 1);
  let cursor = 50;
  for (let i = 0; i < 5; i++) {
    cursor += 240000;
    add('ended', i, cursor, 240);
    add('play', i + 1, cursor + 50, 0);
    cursor += 100 * (i + 1);
    add('playing', i + 1, cursor, 0);
  }
  add('visibilitychange', 5, cursor + 11000, 11, 'visible');
  return { index: { chapters }, trace: { manifest: { tracks }, events } };
}

test('five ordered transitions, separate event intervals and clock lag', () => {
  const result = analyze(recording());
  assert.deepEqual(result.errors, []);
  assert.equal(result.count, 5);
  assert.equal(result.advanced, 1210);
  assert.equal(result.lag, 1.5);
  assert.equal(result.totalMs, 1500);
  assert.equal(result.medianMs, 300);
  assert.equal(result.maxMs, 500);
  assert.equal(result.residualSeconds, 0);
});

test('a correct final cursor cannot stand in for missing or altered media evidence', () => {
  for (const change of [
    e => e.splice(5, 1),
    e => { e[4].src = 'blob:http://10.0.2.2:4178/not-an-mp3'; },
    e => { e[7].src = e[4].src; },
    e => { e[7].time = 2; },
    e => { e[7].rate = 1.5; },
    e => e.splice(5, 0, { type: 'seeking', visibility: 'hidden' }),
    e => e.splice(5, 0, { type: 'visibilitychange', visibility: 'visible' }),
  ]) {
    const report = recording();
    change(report.trace.events);
    assert(analyze(report).errors.length > 0, change.toString());
  }
});
