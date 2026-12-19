// Local audition copy from the same hash-checked tracks as the isolated site.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import assert from 'node:assert/strict';

const run = resolve(process.argv[2]);
assert(run.startsWith(resolve('.vitest/radio-internal') + sep));
const { scope, episodes } = JSON.parse(readFileSync(join(run, 'input/catalog.json'), 'utf8'));
assert.equal(scope, 'internal');
const args = ['-v', 'error', '-xerror', '-n'];
const filters = [];
const pause = 0.8;
let duration = 0;
for (const [i, ep] of episodes.entries()) {
  assert.equal(ep.approval, 'approved');
  assert.equal(ep.quality, 'checked');
  const path = join(run, 'site', ep.audioUrl);
  assert(path.startsWith(join(run, 'site/episodes') + sep));
  assert.equal(createHash('sha256').update(readFileSync(path)).digest('hex'), ep.sha256);
  args.push('-i', path);
  const last = i === episodes.length - 1;
  filters.push('[' + i + ':a]aformat=sample_rates=22050:channel_layouts=mono' +
    (last ? '' : ',apad=pad_dur=' + pause) + '[a' + i + ']');
  console.log(duration.toFixed(3), ep.title, ep.duration);
  duration += ep.duration + (last ? 0 : pause);
}
filters.push(episodes.map((_, i) => '[a' + i + ']').join('') + 'concat=n=' + episodes.length + ':v=0:a=1[out]');
const file = join(run, 'listen.mp3');
execFileSync('ffmpeg', [...args, '-filter_complex', filters.join(';'), '-map', '[out]',
  '-c:a', 'libmp3lame', '-b:a', '128k', file], { windowsHide: true });
const bytes = execFileSync('ffmpeg', ['-v', 'error', '-xerror', '-i', file, '-ar', '22050',
  '-ac', '1', '-f', 's16le', '-'], { maxBuffer: 64 * 1024 * 1024, windowsHide: true });
const actual = bytes.length / 44100;
assert(Math.abs(actual - duration) < 0.01);
console.log('PASS', actual, file);
