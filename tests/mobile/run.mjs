import { build, preview } from 'vite';
import react from '@vitejs/plugin-react';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import tracks from './tracks.json' with { type: 'json' };

const mode = process.argv[2];
const combined = ['blob', 'blob-quick', 'merged-quick'].includes(mode);
const auto = combined || ['quick', 'full', 'recovery'].includes(mode);
assert(auto || ['serve', 'build'].includes(mode), 'Specify serve, build, quick, full, recovery, blob, blob-quick or merged-quick');
assert(!process.argv[3] || process.argv[3] === 'long', 'Optional output selector must be long');
const root = resolve(import.meta.dirname, '../..');
const output = resolve(root, process.argv[3] === 'long' ? '.vitest/m1b-long' : '.vitest/m0-mobile');
const outDir = resolve(output, auto ? mode + '-site' : 'site');
const hash = data => createHash('sha256').update(data).digest('hex');
const seconds = tracks.reduce((sum, t) => sum + t.seconds, 0);
assert(seconds >= 1500 && new Set(tracks.map(t => t.id)).size === tracks.length);
for (const t of tracks) {
  assert.equal(hash(readFileSync(root + '/public' + t.url)), t.sha256, t.url);
}
const observer = readFileSync(resolve(import.meta.dirname, 'observer.js'), 'utf8');
const config = { configFile: false, root, logLevel: 'warn', build: { outDir } };
await build({ ...config, plugins: [react()] });
const htmlPath = resolve(outDir, 'index.html');
const html = readFileSync(htmlPath, 'utf8');
const manifest = { build: hash(html + observer + JSON.stringify(tracks)), playlist: hash(JSON.stringify(tracks)), seconds, tracks };
writeFileSync(resolve(outDir, 'manifest-m0.json'), JSON.stringify(manifest, null, 2));
writeFileSync(resolve(outDir, 'observer.js'), 'window.m0Manifest=' + JSON.stringify(manifest) + ';\n' + observer);
writeFileSync(htmlPath, html.replace('<head>', '<head><script src="/observer.js"></script>'));
console.log(outDir, manifest.build);
if (combined) {
  execFileSync(process.execPath, [resolve(root, 'tools/chapters/build.mjs'), outDir], { stdio: 'inherit' });
}
if (mode !== 'build') {
  const server = await preview({ ...config, preview: { host: '127.0.0.1', port: auto ? 0 : 4178, strictPort: true } });
  const url = server.resolvedUrls.local[0];
  console.log(url);
  if (auto) {
    try {
      const { run } = await import('./browser.mjs');
      await run(url, mode, resolve(output, mode + '.json'), manifest);
    } finally {
      await server.close();
    }
  }
}
