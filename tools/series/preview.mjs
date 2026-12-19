// Local internal audition only. Serve exactly one built site over loopback.
import assert from 'node:assert/strict';
import { readFileSync, realpathSync } from 'node:fs';
import { join, relative } from 'node:path';
import { preview } from 'vite';

const [run, rawPort] = process.argv.slice(2);
const port = Number(rawPort);
assert(Number.isInteger(port) && port >= 1024 && port <= 65535);
const base = realpathSync('.vitest/radio-internal');
const site = realpathSync(join(run, 'site'));
assert.match(relative(base, site).replaceAll('\\', '/'), /^run-[A-Za-z0-9_-]+\/site$/);
const input = JSON.parse(readFileSync(join(site, '../input/catalog.json'), 'utf8'));
assert.equal(input.scope, 'internal');
assert(input.episodes.length && input.episodes.every(e => e.approval === 'approved' && e.quality === 'checked'));
const server = await preview({
  configFile: false, root: join(site, '..'), publicDir: false, build: { outDir: site, emptyOutDir: false },
  preview: { host: '127.0.0.1', port, strictPort: true, open: false, cors: false,
    headers: { 'Cross-Origin-Resource-Policy': 'same-origin', 'Referrer-Policy': 'no-referrer' } },
});
console.log('Internal', input.version, process.pid, server.resolvedUrls.local[0] + '?transport=blob');
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => server.close());
