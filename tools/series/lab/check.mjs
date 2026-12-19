import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { preview } from 'vite';
import { launch } from '../browser.mjs';

const [folder, flag] = process.argv.slice(2);
assert(/^\.vitest\/m3-lead\/lab-[\w-]+$/.test(folder));
const toc = JSON.parse(readFileSync(join(folder, 'site/m1b-chapters/index.json')));
const target = toc.chapters.at(-1).end;
const server = await preview({ configFile: false, root: resolve(folder), publicDir: false,
  build: { outDir: resolve(folder, 'site') }, preview: { host: '127.0.0.1', port: 0, open: false, cors: false } });
const origin = 'http://127.0.0.1:' + server.httpServer.address().port;
const browser = await launch();
const report = { version: browser.version(), merged: toc.sha256, target, trials: [], passed: false };
const save = () => writeFileSync(join(folder, 'test.json'), JSON.stringify(report, null, 2));
async function check(mbps, action) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const row = { mbps, action };
  report.trials.push(row);
  try {
    const dev = await page.context().newCDPSession(page);
    await dev.send('Network.enable');
    await dev.send('Network.setCacheDisabled', { cacheDisabled: true });
    if (action === 'first' || action === 'later') {
      const bytes = readFileSync(join(folder, 'site', toc.url));
      bytes[action === 'first' ? 1000 : 4 * 131072 + 5] ^= 0x04;
      await page.route('**/*.mp3', r => r.fulfill({ contentType: 'audio/mpeg', body: bytes }));
    }
    await page.goto(origin);
    await page.waitForFunction(() => window.sample?.ready);
    await dev.send('Network.emulateNetworkConditions', {
      offline: false, latency: 80, downloadThroughput: mbps * 125000, uploadThroughput: mbps * 125000,
    });
    await page.getByRole('button', { name: '开始播放', exact: true }).tap();
    if (action === 'cancel') {
      await page.getByRole('button', { name: '停止实验' }).tap();
      await page.waitForTimeout(850);
    } else {
      await page.waitForFunction(() => sample.failure || sample.playError ||
        (sample.complete && labAudio.currentTime > .2), undefined, { timeout: 55000 });
    }
    if (action !== 'ok') await page.waitForFunction(() =>
      labAudio.paused && !labAudio.hasAttribute('src') && labAudio.networkState === HTMLMediaElement.NETWORK_EMPTY);
    row.observation = await page.evaluate(() => ({ ...sample, at: labAudio.currentTime,
      src: labAudio.getAttribute('src'), paused: labAudio.paused, network: labAudio.networkState }));
    const s = row.observation;
    const play = s.events.find(e => e.type === 'playing');
    console.log(mbps, action, play?.ms, s.blocks, s.duration, s.buffered, s.failure, s.playError);
    save();
    assert(s.trusted);
    if (action === 'cancel') {
      assert(s.cancelled && !s.complete && !s.src && !play);
    } else if (action !== 'ok') {
      const block = action === 'first' ? 0 : 4;
      assert(!s.complete && !s.src && s.failure?.includes('Corrupt block ' + block) && s.blocks === block);
      if (block === 0) assert(!play);
    } else {
      assert(!s.failure && !s.playError && s.complete && s.verified === toc.bytes && play.ms < 5000);
      assert.equal(s.buffered.length, 1);
      assert(Math.abs(s.duration - target) < .25 && s.buffered[0][1] > s.at && s.buffered[0][1] < s.at + 115);
      assert(s.downloadMs >= toc.bytes / (mbps * 125) * .93);
      assert.equal(s.events.filter(e => e.type === 'playing').length, 1);
      await page.context().setOffline(true);
      await page.evaluate(at => window.jump(at), target - 1.8);
      await page.waitForFunction(() => labAudio.ended, undefined, { timeout: 7000 });
      row.end = await page.evaluate(() => ({ online: navigator.onLine, time: labAudio.currentTime,
        ended: labAudio.ended, events: sample.events }));
      assert(row.end.ended && !row.end.online);
    }
  } finally {
    save();
    await page.close();
  }
}
try {
  await check(100, 'ok');
  for (const action of ['first', 'later', 'cancel']) await check(5, action);
  if (flag !== '--quick') for (const mbps of [5,30,100,30,100,5,30,5]) await check(mbps, 'ok');
  report.passed = true;
} finally {
  save();
  await browser.close();
  await server.close();
}
