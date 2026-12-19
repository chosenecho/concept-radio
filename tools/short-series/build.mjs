// Keep each historical internal batch reproducible. Extra tracks are opt-in.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { batchNumber, batchesThrough, checkReviewed, editorialRows, prepareChapters } from '../series/series.mjs';

const json = file => JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
assert(process.argv.length === 2 || (process.argv.length === 3 && /^--with-short-\d{2}$/.test(process.argv[2])),
  'Expected [--with-short-NN]');
const version = process.argv[2]?.slice('--with-'.length) ?? 'short-02';
const number = batchNumber(version);
const extended = version !== 'short-02';
const six = number >= 4;
const { program, title, subtitle, summary } = json(join('content', version, 'program.json'));
for (const batch of batchesThrough(version)) program.push(...editorialRows(batch));
const episodes = program.map(row => {
  const { batch = 'short-02', episodeId, termId, enTerm, diagramParts, deconstruct } = row;
  const approval = json(join('content', batch, 'approval.json'));
  assert.equal(approval.scope, 'internal');
  const review = approval.episodes[episodeId];
  assert.equal(review?.approval, 'approved', episodeId);
  assert.equal(review.quality, 'checked', episodeId);
  const track = json(join('.vitest', batch, episodeId + '.json'));
  assert.equal(track.episodeId, episodeId);
  assert.equal(track.termId ?? termId, termId);
  assert.equal(new Set(track.cues.map(c => c.paragraph)).size, diagramParts.length, episodeId);
  assert.equal(track.sha256, review.sha256);
  assert.equal(track.scriptSha256, review.scriptSha256);
  if (row.expectedCues) checkReviewed(row, track, review);
  const lines = row.expectedCues?.map(c => c.text) ??
    readFileSync(join('content', batch, episodeId + '.txt'), 'utf8').trim().split(/\r?\n/).filter(Boolean);
  assert.deepEqual(track.cues.map(c => c.text), lines, 'Reviewed script differs from time sheet');
  assert.equal(createHash('sha256').update(lines.join('')).digest('hex'), review.scriptSha256);
  return {
    episodeId, termId, termIds: [termId], title: track.title, enTerm, diagramParts, deconstruct,
    revision: track.revision, cues: track.cues, duration: track.duration, titleMode: 'none',
    sha256: review.sha256, scriptSha256: review.scriptSha256,
    audioUrl: '/episodes/' + episodeId + '.' + review.sha256.slice(0, 16) + '.mp3',
    approval: review.approval, quality: review.quality, sources: review.sources,
    production: { voice: review.voice, parameters: review.parameters },
  };
});
const series = {
  id: version, title, subtitle, summary,
  steps: episodes.map(({ episodeId, revision }, i) => ({ episodeId, revision, bridgeReason: program[i].bridgeReason })),
};
const root = resolve('.vitest/radio-internal');
mkdirSync(root, { recursive: true });
const out = mkdtempSync(join(root, 'run-'));
const dir = join(out, 'input');
mkdirSync(join(dir, 'episodes'), { recursive: true });
for (const [i, episode] of episodes.entries()) {
  copyFileSync(join('.vitest', program[i].batch ?? 'short-02', episode.episodeId + '.mp3'), join(dir, episode.audioUrl));
}
const catalog = { schema: 1, scope: 'internal', version, series, episodes, alternates: [] };
writeFileSync(join(dir, 'catalog.json'), JSON.stringify(catalog, null, 2));
const run = (args, env) => execFileSync(process.execPath, args, { stdio: 'inherit', windowsHide: true, env });
run(['tools/catalog/catalog.mjs', 'check', dir]);
run(['node_modules/vite/bin/vite.js', 'build', '--outDir', join(out, 'site')], { ...process.env, M1B_CATALOG: dir });
if (number > 4) prepareChapters(out);
console.log(out);
