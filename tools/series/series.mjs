// All material stays private. Bind editorial metadata and timing to the exact reviewed recording.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const read = path => JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');

export function batchNumber(batch) {
  assert(/^short-\d{2}$/.test(batch) && Number(batch.slice(-2)) >= 2, 'Invalid batch');
  return Number(batch.slice(-2));
}

export function batchesThrough(last) {
  const batches = [];
  for (let i = 5; i <= batchNumber(last); ++i) batches.push('short-' + String(i).padStart(2, '0'));
  return batches;
}

export function editorialRows(batch) {
  assert(batchNumber(batch) >= 5);
  const rows = read(join('content', batch, 'metadata.json'));
  assert(Array.isArray(rows) && rows.length > 0);
  assert.equal(new Set(rows.map(r => r.episodeId)).size, rows.length);
  return rows.map(row => {
    const { episodeId, scriptVersion = 1 } = row;
    assert(/^[a-z0-9-]+$/.test(episodeId) && Number.isSafeInteger(scriptVersion) && scriptVersion >= 1);
    const stem = episodeId + (scriptVersion === 1 ? '' : '-v' + scriptVersion);
    const script = readFileSync(join('content', batch, stem + '.txt'), 'utf8').trim().replaceAll('\r\n', '\n');
    const groups = script.split('\n\n');
    const expectedCues = groups.flatMap((p, i) => p.split('\n').map((text, j) => {
      assert(text.trim(), 'Empty sentence in ' + episodeId);
      return { paragraph: i, text, id: episodeId + '-v' + scriptVersion + '-' + i + '-' + j };
    }));
    const diagramParts = groups.map((_, i) => i === 0 ? 'core' : i === groups.length-1 ? 'system' : 'flow');
    return { ...row, batch, expectedCues, diagramParts, metadataSha256: digest(row) };
  });
}

export function checkReviewed(row, track, review) {
  assert.equal(review?.listening?.scope, 'internal', 'Need an explicit private listening review');
  assert(review.listening.reviewer && review.listening.note?.trim().length >= 12);
  assert.equal(review.sha256, track.sha256);
  assert.equal(review.scriptSha256, track.scriptSha256);
  assert.equal(track.revision, 'short-' + track.sha256.slice(0, 12));
  assert.equal(track.audioUrl, row.episodeId + '.mp3');
  assert.equal(track.episodeId, row.episodeId);
  assert.equal(track.termId, row.termId);
  assert.equal(track.title, row.title);
  assert.deepEqual(track.cues.map(({paragraph, text, id}) => ({paragraph, text, id})), row.expectedCues);
  assert.equal(review.metadataSha256, row.metadataSha256, 'Edited copy or sources need review');
  assert.deepEqual(review.sources, row.sources);
  assert.equal(review.sheetSha256, digest(track), 'Changed timing or audio needs review');
}

export function prepareChapters(folder) {
  const catalog = JSON.parse(execFileSync(process.execPath,
    ['tools/catalog/catalog.mjs', 'compile', join(folder, 'input')], { encoding: 'utf8', maxBuffer: 32*1024*1024 }));
  assert.equal(catalog.scope, 'internal');
  const list = join(folder, 'chapter-order.json');
  const tracks = catalog.series.steps.map(step => {
    const item = catalog.episodes.find(e => e.episodeId === step.episodeId && e.revision === step.revision);
    assert(item);
    return item;
  });
  writeFileSync(list, JSON.stringify(tracks));
  const site = join(folder, 'site');
  execFileSync(process.execPath, ['tools/chapters/build.mjs', site, list], { stdio: 'inherit' });
  return read(join(site, 'm1b-chapters/index.json'));
}
