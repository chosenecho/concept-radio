// Trigger real application playback from a new profile for each trial. Apply
// Chromium network shaping after the UI is ready. No off-machine requests.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { preview } from 'vite';
import { launch } from './browser.mjs';

const [run] = process.argv.slice(2);
const raw = name => readFileSync(join(run, name));
const hash = name => createHash('sha256').update(raw(name)).digest('hex');
const catalog = JSON.parse(raw('input/catalog.json'));
const index = JSON.parse(raw('site/m1b-chapters/index.json'));
assert.equal(catalog.scope, 'internal');
assert.equal(hash('site' + index.url), index.sha256);
const base = '.vitest/m3-lead';
mkdirSync(base, { recursive: true });
const out = mkdtempSync(join(base, 'network-'));
const browser = await launch();
const server = await preview({ configFile: false, root: resolve(run), publicDir: false, build: { outDir: resolve(run, 'site') },
  preview: { host: '127.0.0.1', port: 0, open: false, cors: false } });
const origin = 'http://127.0.0.1:' + server.httpServer.address().port;
const modes = ['single', 'merged', 'blob'];
const speeds = [5, 30, 100];
const report = { index: hash('site/index.html'), sha256: index.sha256, bytes: index.bytes,
  browser: browser.version(), latency: 80, trials: [], errors: [], summary: [], passed: false };
const save = () => writeFileSync(join(out, 'network.json'), JSON.stringify(report, null, 2));
console.log(out);
async function measure(mode, mbps, round) {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  try {
    p.on('request', r => {
      if (/^https?:/.test(r.url()) && !r.url().startsWith(origin + '/')) report.errors.push('Off-origin request');
    });
    p.on('pageerror', e => report.errors.push(e.message));
    await p.addInitScript(() => {
      window.calls = 0;
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function (...args) {
        window.calls++;
        this.addEventListener('playing', () => {
          window.measured ??= { ms: performance.now() - window.tapped, src: this.currentSrc, time: this.currentTime };
        }, { once: true });
        return play.apply(this, args);
      };
      addEventListener('click', e => {
        if (e.isTrusted) window.tapped = performance.now();
      }, { once: true, capture: true });
    });
    const dev = await p.context().newCDPSession(p);
    await dev.send('Network.enable');
    await dev.send('Network.setCacheDisabled', { cacheDisabled: true });
    await p.goto(origin + (mode === 'single' ? '/' : '/?transport=' + mode));
    const play = p.getByRole('button', { name: '开始播放', exact: true });
    await play.waitFor();
    assert.equal(await p.evaluate(() => performance.getEntriesByType('resource').filter(e =>
      e.name.endsWith('.mp3')).length), 0);
    await dev.send('Network.emulateNetworkConditions', {
      offline: false, latency: report.latency, downloadThroughput: mbps * 125000, uploadThroughput: mbps * 125000,
    });
    await play.tap();
    await p.waitForFunction(() => window.measured, undefined, { timeout: 55000 });
    const sample = await p.evaluate(() => ({ ...window.measured, starts: window.calls,
      fetched: performance.getEntriesByType('resource').filter(e => e.name.endsWith('.mp3')).map(e =>
        ({ url: e.name, bytes: e.decodedBodySize, ms: e.duration })) }));
    assert.equal(sample.starts, 1);
    assert(Number.isFinite(sample.ms) && sample.ms > 0 && sample.time < .5);
    if (mode === 'blob') {
      assert(sample.src.startsWith('blob:' + origin));
      const download = sample.fetched.find(f => f.url === origin + index.url);
      assert(download && download.bytes === index.bytes, 'Missing complete MP3 transfer');
      // A cached or unthrottled file must not qualify as a constrained download.
      assert(download.ms >= index.bytes / (mbps * 125) * .93, 'Network shaping ineffective');
    } else assert.equal(sample.src, origin + (mode === 'merged' ? index.url : catalog.episodes[0].audioUrl));
    report.trials.push({ round, mbps, mode, ...sample });
    console.log(round, mbps, mode, sample.ms.toFixed(1));
    save();
  } finally {
    await p.close();
  }
}
try {
  for (let round = 0; round < 3; round++) {
    for (let speed = 0; speed < speeds.length; speed++) {
      for (let i = 0; i < modes.length; i++) {
        await measure(modes[(i + round) % 3], speeds[(speed + round) % 3], round);
      }
    }
  }
  for (const mbps of speeds) for (const mode of modes) {
    const times = report.trials.filter(t => t.mode === mode && t.mbps === mbps).map(t => t.ms).sort((a, b) => a - b);
    assert.equal(times.length, 3);
    report.summary.push({ mbps, mode, minMs: times[0], medianMs: times[1], maxMs: times[2] });
  }
  assert.deepEqual(report.errors, []);
  report.passed = true;
  console.table(report.summary);
} finally {
  save();
  await browser.close();
  await server.close();
}
