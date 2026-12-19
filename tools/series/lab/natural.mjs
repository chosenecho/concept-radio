import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { preview } from 'vite';
import { launch } from '../browser.mjs';

const [folder] = process.argv.slice(2);
assert(/^\.vitest\/m3-lead\/lab-[\w-]+$/.test(folder));
const root = resolve(folder, 'site');
const toc = JSON.parse(readFileSync(join(root, 'm1b-chapters/index.json')));
const digest = f => createHash('sha256').update(readFileSync(join(root, f))).digest('hex');
assert.equal(digest(toc.url), toc.sha256);
const target = toc.chapters.at(-1).end;
assert(target > 1200);
const server = await preview({ configFile: false, root: resolve(folder), publicDir: false,
  build: { outDir: root }, preview: { host: '127.0.0.1', port: 0, open: false, cors: false } });
const origin = 'http://127.0.0.1:' + server.httpServer.address().port;
const browser = await launch();
const report = { version: browser.version(), merged: toc.sha256, script: digest('progressive.mjs'),
  html: digest('index.html'), target, mbps: 5, latency: 80, requests: [], samples: [], passed: false };
const save = () => writeFileSync(join(folder, 'natural.json'), JSON.stringify(report, null, 2));
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  page.on('request', req => report.requests.push({ url: req.url(), wall: Date.now() }));
  const dev = await page.context().newCDPSession(page);
  await dev.send('Network.enable');
  await dev.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.goto(origin);
  await page.waitForFunction(() => window.sample?.ready);
  await dev.send('Network.emulateNetworkConditions', {
    offline: false, latency: report.latency, downloadThroughput: report.mbps * 125000, uploadThroughput: report.mbps * 125000,
  });
  const snapshot = async () => {
    const s = await page.evaluate(() => ({
      observation: window.sample, point: { time: labAudio.currentTime, wall: Date.now(),
        rate: labAudio.playbackRate, src: labAudio.currentSrc, online: navigator.onLine, ended: labAudio.ended,
        start: labAudio.buffered.length && labAudio.buffered.start(0),
        end: labAudio.buffered.length && labAudio.buffered.end(labAudio.buffered.length - 1),
        pushed: sample.pushed, verified: sample.verified, failure: sample.failure ?? sample.playError },
    }));
    report.observation = s.observation;
    report.samples.push(s.point);
    save();
    console.log(new Date().toISOString(), s.point.time, s.point.pushed, s.point.start, s.point.end, s.point.online);
    assert(!s.point.failure, s.point.failure);
    assert.equal(s.point.rate, 1);
    return s.point;
  };
  await page.getByRole('button', { name: '开始播放', exact: true }).tap();
  await page.waitForFunction(() => sample.failure || sample.playError || labAudio.currentTime > .15);
  const at = await snapshot();
  assert(at.verified < toc.bytes && at.time < 2);
  await page.waitForFunction(() => sample.complete || sample.failure || sample.playError, undefined, { timeout: 60000 });
  await page.context().setOffline(true);
  const first = await snapshot();
  assert(!first.online && first.verified === toc.bytes && first.pushed < toc.bytes);
  const deadline = first.wall + target * 1000;
  let point = first;
  while (!point.ended && Date.now() < deadline) {
    await page.waitForFunction(() => labAudio.ended || sample.failure || sample.playError, undefined, { timeout: 30000 })
      .catch(error => { if (error.name !== 'TimeoutError') throw error; });
    point = await snapshot();
    assert(!point.online && point.src === at.src && point.end > 0 && point.end - point.time < 115);
  }
  const s = report.observation;
  const types = t => s.events.filter(e => e.type === t);
  const start = types('playing')[0], stop = types('ended')[0];
  assert(s.trusted && s.complete && point.ended && start && stop && point.pushed === toc.bytes);
  assert.equal(types('playing').length, 1);
  assert.equal(types('ended').length, 1);
  assert(s.events.every(e => e.rate === 1 && !['error','ratechange','seeking','seeked','stalled'].includes(e.type)));
  assert(!types('waiting').some(e => e.ms > start.ms));
  assert(!types('pause').some(e => e.time < target - .25));
  assert(Math.abs((stop.wall - start.wall) / 1000 - target) < 2 && Math.abs(point.time - target) < .25);
  assert(point.time - first.time >= 1200 && point.start > 1000 && start.ms < 5000);
  assert.equal(report.requests.filter(r => r.url.endsWith('.mp3')).length, 1);
  assert(!report.requests.some(r => r.wall > first.wall));
  report.passed = true;
} finally {
  save();
  await browser.close();
  await server.close();
}
