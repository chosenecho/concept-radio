// Real 15-minute wall clock, isolated local origin and the M0 queue. No clock injection.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import tracks from '../mobile/tracks.json' with { type: 'json' };
import { launch, serve } from './browser.mjs';

const site = resolve(process.argv[2]);
const output = resolve(process.argv[3]);
const hash = path => createHash('sha256').update(readFileSync(path)).digest('hex');
for (const t of tracks) assert.equal(hash(join(site, t.url)), t.sha256);
const server = await serve(site);
const browser = await launch();
const report = { browser: browser.version(), html: hash(join(site, 'index.html')), errors: [], passed: false };
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const button = name => page.getByRole('button', { name, exact: true });
async function save() {
  report.events = await page.evaluate(() => window.m0Report().events);
  writeFileSync(output, JSON.stringify(report, null, 2));
}
try {
  page.on('pageerror', e => report.errors.push(e.message));
  const observer = readFileSync(new URL('../mobile/observer.js', import.meta.url), 'utf8');
  await page.addInitScript({ content: 'window.m0Manifest=' + JSON.stringify({ tracks, build: 'timer' }) + ';\n' + observer });
  await page.goto(server.resolvedUrls.local[0]);
  await button('开始播放').tap();
  await page.waitForFunction(() => window.m0Audio?.currentTime > .5);
  await button('播放倍速').tap();
  const choice = button('15 分钟');
  await choice.waitFor();
  await choice.evaluate(el => el.addEventListener('click', () => { window.chosenAt = Date.now(); }, { capture: true }));
  await choice.tap();
  report.started = await page.evaluate(() => window.chosenAt);
  assert(report.started);
  await page.keyboard.press('Escape');
  await save();
  const stopped = page.getByText('已定时暂停 · 点播放继续收听', { exact: true });
  for (let i = 0; i < 32 && !await stopped.isVisible(); i++) {
    await stopped.waitFor({ timeout: 30000 }).catch(e => { if (e.name !== 'TimeoutError') throw e; });
    await save();
  }
  assert(await stopped.isVisible());
  const events = report.events;
  const pause = events.findLast(e => e.type === 'pause');
  report.elapsedMs = pause.at - report.started;
  report.transitions = events.filter(e => e.type === 'ended').length;
  assert(Math.abs(report.elapsedMs - 900000) < 2000);
  assert(report.transitions > 5);
  assert(!events.some(e => e.type === 'error' || (e.rate != null && e.rate !== 1)));
  await page.waitForTimeout(1500);
  assert(await page.evaluate(() => window.m0Audio.paused));
  await button('开始播放').tap();
  await page.waitForFunction(t => !window.m0Audio.paused && window.m0Audio.currentTime > t + .3, pause.time);
  assert.equal(await page.evaluate(() => window.m0Audio.currentSrc), pause.src);
  assert.deepEqual(report.errors, []);
  report.passed = true;
  console.log('PASS', report.elapsedMs, report.transitions);
} finally {
  await save();
  await browser.close();
  await server.close();
}
