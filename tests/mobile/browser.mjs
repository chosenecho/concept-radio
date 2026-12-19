import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

function playwright() {
  const require = createRequire(import.meta.url);
  if (process.env.M0_PLAYWRIGHT) return require(resolve(process.env.M0_PLAYWRIGHT));
  try { return require('playwright'); }
  catch { return require(resolve(process.env.APPDATA, 'npm/node_modules/@playwright/cli/node_modules/playwright')); }
}

export async function run(url, mode, path, manifest) {
  const quick = mode.endsWith('quick');
  const combined = mode.startsWith('blob') || mode.startsWith('merged');
  const browser = await playwright().chromium.launch({ executablePath: process.env.M0_CHROMIUM });
  if (mode === 'recovery') {
    try {
      const { verifyRecovery } = await import('./recovery.mjs');
      await verifyRecovery(browser, url, path, manifest);
    } finally {
      await browser.close();
    }
    return;
  }
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const report = {
    mode, started: new Date(), browser: browser.version(), platform: process.platform,
    network: 'loopback, no throttling', output: 'headless', responses: [], errors: [], passed: false,
  };
  page.on('pageerror', e => report.errors.push(e.message));
  page.on('response', r => {
    if (r.url().endsWith('.mp3')) report.responses.push({ url: r.url(), status: r.status() });
  });
  async function save() {
    report.trace = await page.evaluate(() => window.m0Report?.()).catch(() => report.trace);
    writeFileSync(path, JSON.stringify(report, null, 2));
  }
  const play = () => page.getByRole('button', { name: '开始播放', exact: true }).tap({ timeout: 7000 });
  const waitTrack = (track, min) => page.waitForFunction(({ url, min }) => {
    const a = window.m0Audio;
    return a?.currentSrc.endsWith(url) && a.currentTime >= min && !a.paused && !a.seeking && a.readyState >= 3 && a.playbackRate === 1;
  }, { url: track.url, min }, { timeout: 12000 });
  async function individual() {
    if (quick) {
      await waitTrack(manifest.tracks[0], 5);
      await page.getByRole('button', { name: '暂停', exact: true }).tap();
      const before = await page.evaluate(() => window.m0Audio.currentTime);
      await page.reload();
      await play();
      await waitTrack(manifest.tracks[0], before - 0.9);
      const after = await page.evaluate(() => window.m0Audio.currentTime);
      report.refresh = { before, after, delta: after - before };
      assert(Math.abs(after - before) <= 1, JSON.stringify(report.refresh));
    }
    for (const [i, track] of manifest.tracks.entries()) {
      await waitTrack(track, 0.2);
      const length = await page.evaluate(() => window.m0Audio.duration);
      assert(Math.abs(length - track.seconds) < 0.15, track.id + ': ' + length);
      if (quick) await page.evaluate(() => { window.m0Audio.currentTime = window.m0Audio.duration - 0.45; });
      await page.waitForFunction(url => window.m0Report().events.some(e => e.type === 'ended' && e.src.endsWith(url)), track.url,
        { timeout: quick ? 5000 : (track.seconds + 20) * 1000, polling: 250 });
      console.log(i + 1, track.id, length);
      await save();
    }
  }
  try {
    await page.goto(combined ? url + '?transport=' + mode.split('-')[0] : url);
    await play();
    if (combined) {
      const { chapters } = await import('../../tools/long-play/chapters.mjs');
      await chapters({ page, url, report, save, quick, manifest });
    } else await individual();
    await page.getByRole('button', { name: '重新收听本组', exact: true }).waitFor({ timeout: 5000 });
    report.completion = await page.evaluate(() => ({
      label: document.querySelector('.listen-end')?.innerText, paused: window.m0Audio.paused,
      session: JSON.parse(localStorage.getItem('concept-radio-session-v3')),
    }));
    assert(report.completion.paused);
    assert.equal(report.completion.session.currentTermId, manifest.tracks.at(-1).id);
    assert.deepEqual(report.completion.session.queueTermIds, manifest.tracks.map(t => t.id));
    await page.waitForTimeout(1200);
    await save();
    const { events, storageError } = report.trace;
    assert(!storageError);
    assert.deepEqual(report.errors, []);
    const started = events.find(e => e.type === 'playing');
    report.firstPlayMs = started.at - events.find(e => e.type === 'button').at;
    report.elapsedMs = events.findLast(e => e.type === 'ended').at - started.at;
    if (!combined) assert.deepEqual(events.filter(e => e.type === 'ended').map(e => new URL(e.src).pathname), manifest.tracks.map(t => t.url));
    assert(!events.some(e => e.type === 'error' || e.error));
    if (!quick) {
      const seeks = events.filter(e => e.type === 'seeking' || e.type === 'seeked');
      assert.equal(seeks.length, 0, 'No scripted or implicit seek in a full run');
      assert(report.elapsedMs >= 1500000);
      assert.equal(events.filter(e => e.type === 'button').length, 1);
      if (!combined) assert.deepEqual(events.filter(e => e.type === 'playing').map(e => new URL(e.src).pathname), manifest.tracks.map(t => t.url));
      assert(events.every(e => !e.src || e.rate === 1));
    }
    report.passed = true;
  } catch (e) {
    report.failure = String(e);
    throw e;
  } finally {
    report.finished = new Date();
    await save();
    await browser.close();
    console.log(path);
  }
}
