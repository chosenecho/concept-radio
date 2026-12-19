// Rebuild the private site and listening copy solely from an authenticated
// production archive and this checkout. Never overwrite a working catalog.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { prepareChapters } from './series.mjs';

const [zip, sha256, baseline] = process.argv.slice(2);
assert.match(sha256, /^[0-9a-f]{64}$/, 'Supply the expected, independently saved SHA-256');
const sha = path => createHash('sha256').update(readFileSync(path)).digest('hex');
const restored = execFileSync('python', ['-B', 'tools/archive/archive.py', 'restore', zip, '--sha256', sha256],
  { encoding: 'utf8', windowsHide: true }).trim().split(/\r?\n/).at(-1);
assert.match(restored, /^\.vitest\/m3-archive\/restore-[\w-]+$/);
const src = join(restored, 'run');
const base = resolve('.vitest/radio-internal');
mkdirSync(base, { recursive: true });
assert.equal(realpathSync(base), base);
execFileSync('git', ['check-ignore', '-q', '--', '.vitest/radio-internal/']);
const out = mkdtempSync(join(base, 'run-'));
const input = join(out, 'input');
cpSync(join(src, 'input'), input, { recursive: true, force: false, errorOnExist: true });
const data = JSON.parse(readFileSync(join(input, 'catalog.json')));
assert.equal(data.scope, 'internal');
const run = (args, env) => execFileSync(process.execPath, args, { windowsHide: true, env, stdio: 'inherit' });
run(['node_modules/vite/bin/vite.js', 'build', '--outDir', join(out, 'site')], { ...process.env, M1B_CATALOG: input });
const media = prepareChapters(out);
const report = { version: data.version, zip: sha256, restored, tracks: media.chapters.length, merged: media.sha256,
  catalog: sha(join(input, 'catalog.json')), order: sha(join(out, 'chapter-order.json')), passed: false };
assert.equal(report.order, sha(join(src, 'chapter-order.json')));
assert.equal(sha(join(out, 'site/m1b-chapters/index.json')), sha(join(src, 'site/m1b-chapters/index.json')));
run(['tests/integration/listen.mjs', out]);
report.listen = sha(join(out, 'listen.mp3'));
const tree = folder => {
  const site = join(folder, 'site');
  return Object.fromEntries(readdirSync(site, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => join(entry.parentPath, entry.name))
    .map(path => [relative(site, path).replaceAll('\\', '/'), sha(path)]).sort());
};
report.site = tree(out);
if (baseline) {
  assert.match(relative(base, realpathSync(baseline)), /^run-[\w-]+$/);
  assert.deepEqual(report.site, tree(baseline), 'Restored site differs from reference');
  assert.equal(report.order, sha(join(baseline, 'chapter-order.json')));
  assert.equal(report.catalog, sha(join(baseline, 'input/catalog.json')));
  assert.equal(report.listen, sha(join(baseline, 'listen.mp3')));
  report.matches = relative(base, realpathSync(baseline));
}
report.passed = true;
writeFileSync(join(out, 'restore.json'), JSON.stringify(report, null, 2), { flag: 'wx' });
console.log('Restored', report.version, report.tracks, 'tracks', Object.keys(report.site).length, 'site files');
console.log(relative(process.cwd(), out).replaceAll('\\', '/'));
