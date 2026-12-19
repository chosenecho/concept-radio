// Build a self-contained, private comparison. Never write to the app or its public catalog.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const input = '.vitest/p0-story';
const out = '.vitest/p0-lead';
const digest = data => createHash('sha256').update(data).digest('hex');
const metadata = JSON.parse(readFileSync('content/daily/metadata.json', 'utf8'));
const approval = JSON.parse(readFileSync('content/daily/listening.json', 'utf8'));
const tracks = {};
const hashes = {};
for (const topic of ['bookstore', 'bakery']) {
  const { title, originals } = metadata[topic];
  const versions = {};
  for (const variant of ['B', 'A']) {
    const bytes = readFileSync(join(input, topic, variant + '.mp3'));
    const hash = digest(bytes);
    const sheet = JSON.parse(readFileSync(join(input, topic, variant + '.json'), 'utf8'));
    assert.equal(hash, sheet.sha256);
    assert.equal(hash, approval[topic][variant === 'B' ? 'sha256' : 'mixSha256']);
    if (variant === 'B') {
      assert.equal(sheet.scope, 'internal');
      assert.equal(sheet.status, 'internal-ai-reviewed');
      const copy = readFileSync('content/daily/' + topic + '.txt', 'utf8')
        .replace(/^\uFEFF/, '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
      assert.deepEqual(sheet.cues.map(c => c.text), copy);
    } else {
      assert.deepEqual(sheet.parts.map(part => part.id), originals);
    }
    hashes[topic + '/' + variant] = hash;
    versions[variant] = 'data:audio/mpeg;base64,' + bytes.toString('base64');
  }
  tracks[topic] = { title, originals, versions };
}
assert.equal(new Set(Object.values(hashes)).size, 4);
mkdirSync(out, { recursive: true });
const dest = mkdtempSync(join(out, 'listen-'));
const html = readFileSync(new URL('./listen.html', import.meta.url), 'utf8')
  .replace('/*TRACKS*/null', () => JSON.stringify(tracks).replaceAll('<', '\\u003c'));
writeFileSync(join(dest, 'index.html'), html);
writeFileSync(join(dest, 'hashes.json'), JSON.stringify({ ...hashes, html: digest(html) }, null, 2));
console.log(dest);
