// Local-only cold starts and controlled failures on an actual internal build.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { preview } from 'vite';
import { launch } from './browser.mjs';

const [dir, out, option] = process.argv.slice(2);
const site = resolve(dir, 'site');
const catalog = JSON.parse(readFileSync(join(dir, 'input/catalog.json'), 'utf8'));
assert.equal(catalog.scope, 'internal');
const index = JSON.parse(readFileSync(join(site, 'm1b-chapters/index.json')));
const digest = data => createHash('sha256').update(data).digest('hex');
const merged = readFileSync(join(site, index.url));
assert.equal(digest(merged), index.sha256);
const report = { version: catalog.version, sha256: index.sha256, bytes: merged.length, indexSha: digest(readFileSync(join(site, 'index.html'))),
  cases: {}, profiles: [], starts: {}, errors: [], passed: false };
const baseline = option === '--baseline';
mkdirSync(out, { recursive: true });
const browser = await launch();
const server = await preview({ configFile: false, root: resolve(dir), publicDir: false, build: { outDir: site },
  preview: { host: '127.0.0.1', port: 0, open: false, cors: false } });
const origin = 'http://127.0.0.1:' + server.httpServer.address().port;
const button = (page, name) => page.getByRole('button', { name, exact: true });
const path = n => join(out, n + '.png');
const snap = (page, name) => page.screenshot({ path: path(name) });
async function message(p, needle) {
  if (!baseline && needle) await p.locator('.listen-group-audio').filter({ hasText: needle }).waitFor();
  return p.evaluate(() => document.querySelector('.listen-group-audio')?.textContent || null);
}
async function page(mode = 'blob', width = 390, height = 844, dark = false) {
  const p = await browser.newPage({ viewport: { width, height }, colorScheme: dark ? 'dark' : 'light',
    reducedMotion: dark ? 'reduce' : 'no-preference', isMobile: true, hasTouch: true });
  p.setDefaultTimeout(10000);
  p.on('pageerror', error => report.errors.push(error.message));
  await p.addInitScript(() => {
    window.recent = [];
    window.calls = [];
    const observed = new Set();
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (...args) {
      window.active = this;
      // A failed request may be retried on the same Audio element. Subscribe
      // once per element, so the old play call can't count the retry twice.
      if (!observed.has(this)) {
        observed.add(this);
        this.addEventListener('playing', () => window.recent.push({
          at: performance.now(), url: this.currentSrc, offset: this.currentTime,
        }));
      }
      window.calls.push({ at: performance.now(), url: this.src, element: [...observed].indexOf(this) });
      return play.apply(this, args);
    };
    addEventListener('click', () => { window.startAt = performance.now(); }, { once: true, capture: true });
  });
  await p.goto(origin + (mode ? '/?transport=' + mode : '/'));
  await button(p, '开始播放').waitFor();
  return p;
}
const play = p => button(p, '开始播放').tap();
const pause = p => button(p, '暂停').tap();
const progressing = async (p, start = .1) => {
  await p.waitForFunction(at => window.active && !window.active.paused && window.active.currentTime > at &&
    window.recent.length, start);
  return p.evaluate(() => ({ src: window.active.currentSrc, ms: window.recent[0].at - window.startAt,
    starts: window.recent.length, t: window.active.currentTime }));
};
async function stalled() {
  const p = await page();
  let release, saw;
  const stall = new Promise(r => { release = r; });
  const seen = new Promise(r => { saw = r; });
  await p.route('**/m1b-chapters/*.mp3', async route => {
    saw(true);
    await stall;
    await route.continue().catch(() => {});
  }, { times: 1 });
  await play(p);
  let timer;
  try {
    assert(await Promise.race([seen, new Promise(r => { timer = setTimeout(() => r(false), 7000); })]));
    await p.waitForTimeout(500);
    const msg = await message(p, '正在预载');
    assert.deepEqual(await p.evaluate(() => window.recent), []);
    await snap(p, 'pending');
    await pause(p);
    release();
    await p.waitForTimeout(500);
    assert.equal(await message(p), null);
    assert.deepEqual(await p.evaluate(() => window.recent), []);
    report.cases.cancel = { msg, unexpectedStarts: 0 };
    await play(p);
    const s = await progressing(p);
    assert(s.src.startsWith('blob:') && s.starts === 1);
    const ready = await message(p, '已预载');
    await snap(p, 'ready');
    await p.context().setOffline(true);
    await pause(p);
    const paused = await p.evaluate(() => window.active.currentTime);
    await p.waitForTimeout(400);
    assert.equal(await p.evaluate(() => window.active.currentTime), paused);
    await play(p);
    await progressing(p, paused + .4);
    await button(p, '下一篇').tap();
    await p.getByRole('heading', { level: 1, name: catalog.episodes[1].title }).waitFor();
    const after = await progressing(p, index.chapters[1].start + .3);
    assert.equal(after.src, s.src);
    assert.equal(await message(p, '已预载'), ready);
    await pause(p);
    report.cases.offlineControls = { paused, afterNext: after.t, ready };
  } finally {
    clearTimeout(timer);
    release();
    await p.close();
  }
}

async function corrupt() {
  const p = await page();
  const body = Buffer.from(merged);
  body[500] ^= 1;
  await p.route('**/m1b-chapters/*.mp3', route => route.fulfill({ status: 200, contentType: 'audio/mpeg', body }));
  await play(p);
  const s = await progressing(p);
  assert.equal(s.src, origin + catalog.episodes[0].audioUrl);
  const warning = await message(p, '逐篇播放');
  report.cases.corrupt = { bytes: body.length, sha256: digest(body), warning, fallback: s.src };
  await snap(p, 'fallback');
  await p.close();
}

async function failAndRecover() {
  const p = await page();
  const block = route => route.abort('internetdisconnected');
  await p.route('**/*.mp3', block);
  await play(p);
  await button(p, '重试').waitFor();
  const failed = await p.evaluate(() => ({ starts: window.recent.length, message: document.querySelector('[role=alert]')?.textContent,
    progress: document.querySelector('#track-scrubber')?.value }));
  assert(failed.message && failed.starts === 0 && Number(failed.progress) === 0);
  assert.equal(await message(p), null);
  await p.unroute('**/*.mp3', block);
  await button(p, '重试').tap();
  const retry = await progressing(p);
  await p.waitForTimeout(600);
  const trace = await p.evaluate(() => ({ calls: window.calls, playing: window.recent }));
  report.cases.retry = { failed, retry, trace };
  assert.equal(retry.starts, 1);
  assert.equal(trace.calls.length, 2);
  assert.equal(trace.playing.length, 1);
  await p.close();
}

async function layout(width, height, dark) {
  const p = await page('blob', width, height, dark);
  if (dark) await p.addStyleTag({ content: 'html{font-size:125%!important}' });
  const result = async () => p.evaluate(() => {
    const play = document.querySelector('.listen-play-btn').getBoundingClientRect();
    const footer = document.querySelector('.listen-dock').getBoundingClientRect();
    return { x: play.x, y: play.y, w: play.width, h: play.height, area: [innerWidth, innerHeight],
      fits: play.x >= 0 && play.right <= innerWidth && play.y >= 0 && play.bottom <= innerHeight &&
        footer.right <= innerWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1,
      touched: document.elementFromPoint(play.x + play.width / 2, play.y + play.height / 2)?.closest('.listen-play-btn') != null };
  });
  const before = await result();
  await play(p);
  await progressing(p);
  await message(p, '已预载');
  const after = await result();
  await snap(p, 'size-' + width);
  report.profiles.push({ width, height, dark, before, after });
  for (const r of [before, after]) assert(r.fits && r.touched && r.w >= 44 && r.h >= 44, JSON.stringify(r));
  await p.close();
}

try {
  await stalled();
  await corrupt();
  if (!baseline) {
    await failAndRecover();
    for (const args of [[360, 640, true], [390, 844, false], [430, 932, true], [844, 390, false]]) await layout(...args);
    for (let i = 0; i < 10; i++) for (const mode of i % 2 ? ['blob', 'merged', ''] : ['', 'merged', 'blob']) {
      const p = await page(mode);
      await play(p);
      const { ms, src, starts } = await progressing(p);
      assert(ms >= 0 && starts === 1);
      if (mode === 'blob') assert(src.startsWith('blob:'));
      else assert.equal(src, origin + (mode ? index.url : catalog.episodes[0].audioUrl));
      (report.starts[mode || 'single'] ??= []).push(ms);
      await p.close();
    }
  }
  assert.deepEqual(report.errors, []);
  report.passed = true;
  console.log('PASS', report.version, 'cases', Object.keys(report.cases), 'cold starts', Object.values(report.starts).flat().length);
} finally {
  writeFileSync(join(out, 'transport.json'), JSON.stringify(report, null, 2) + '\n');
  await browser.close();
  await server.close();
}
