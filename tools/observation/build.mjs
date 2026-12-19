// Produce one strictly local moderator worksheet, outside the app's public or preview roots.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const [run, apk] = process.argv.slice(2);
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const read = path => readFileSync(path, 'utf8');
const catalog = JSON.parse(read(join(run, 'input/catalog.json')));
assert.equal(catalog.scope, 'internal');
const verification = JSON.parse(execFileSync('python',
  ['-B', '-X', 'utf8', 'tests/device/qa.py', 'verify', '--site', join(run, 'site'), '--apk', apk],
  { encoding: 'utf8' }));
const order = JSON.parse(read(join(run, 'chapter-order.json')));
assert.deepEqual(order.map(track => track.sha256), catalog.episodes.map(track => track.sha256));
assert(verification.expectedMs >= 1_200_000);
const rules = JSON.parse(read('tools/observation/rubric.json'));
assert.deepEqual(order.map(e => e.episodeId), Object.keys(rules), 'Review rubrics for this edition');
const stamp = {
  schema: 1, version: catalog.version, order: verification.siteSha256, apk: verification.sha256,
  site: hash(readFileSync(join(run, 'site/index.html'))), rubric: hash(JSON.stringify(rules)),
};
const data = { stamp, duration: verification.expectedMs, tracks: order.map(e => ({
  id: e.episodeId, title: e.title, duration: e.duration, lines: e.cues.map(c => c.text), rule: rules[e.episodeId],
})) };
const html = read('tools/observation/worksheet.html')
  .replace('/* DATA */', () => 'const program = ' + JSON.stringify(data).replaceAll('<', '\\u003c') + ';')
  .replace('/* SCORING */', () => read('tools/observation/scoring.mjs').replace(/^export /gm, ''))
  .replace('/* UI */', () => read('tools/observation/form.mjs').replace(/^export /gm, '') +
    '\nattach(program, { cohorts, clients, fields, emptySheet, validate, assess, channel });');
const base = resolve('.vitest/m3-observe');
mkdirSync(base, { recursive: true });
const path = join(mkdtempSync(join(base, 'sheet-')), 'listen.html');
writeFileSync(path, html, { flag: 'wx' });
console.log(path);
