// Run from the repository root after npm run build. No mocked media or app imports.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { release } from 'node:os';
import { join, resolve } from 'node:path';
import { preview } from 'vite';

const full = process.argv.includes('--full');
assert(process.argv.slice(2).every(arg => arg === '--full'), 'Usage: node tests/browser/m1-check.mjs [--full]');
const out = resolve('.vitest/m1a-check', full ? 'full' : 'quick');
mkdirSync(out, { recursive: true });
const episode = JSON.parse(readFileSync('src/episodes/opportunity.json', 'utf8'));
const sessionKey = 'concept-radio-session-v3';
const digest = data => createHash('sha256').update(data).digest('hex');
const report = {
  started: new Date(), platform: [process.platform, release(), process.arch], node: process.version,
  mode: full ? 'full' : 'quick', environment: 'headless Chromium, loopback, mobile emulation',
  episode, pages: [], errors: [], passed: false,
};

function launch() {
  const require = createRequire(import.meta.url);
  let playwright;
  if (process.env.M1_PLAYWRIGHT) playwright = require(resolve(process.env.M1_PLAYWRIGHT));
  else {
    try { playwright = require('playwright'); }
    catch (error) {
      if (!process.env.APPDATA) throw error;
      playwright = require(join(process.env.APPDATA, 'npm/node_modules/@playwright/cli/node_modules/playwright'));
    }
  }
  const shell = join(process.env.LOCALAPPDATA ?? '', 'ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-win64/chrome-headless-shell.exe');
  return playwright.chromium.launch({ executablePath: process.env.M1_CHROMIUM || (existsSync(shell) ? shell : undefined) });
}

// Listen before the app registers its own ended handler, which can reset the source.
function observe() {
  window.eventsM1 = [];
  window.Audio = new Proxy(Audio, {
    construct(target, args) {
      const audio = Reflect.construct(target, args);
      for (const type of 'playing play pause seeking seeked ended error ratechange waiting timeupdate'.split(' ')) {
        audio.addEventListener(type, () => {
          if (type === 'play') window.audioM1 = audio;
          window.eventsM1.push({
            type, at: performance.now(), src: audio.currentSrc || audio.src,
            time: audio.currentTime, rate: audio.playbackRate, duration: audio.duration,
            error: audio.error?.code,
          });
        });
      }
      return audio;
    },
  });
}

let browser, server, url;
const button = (page, name) => page.getByRole('button', { name, exact: true });
const tap = (page, name) => button(page, name).tap();
const shot = (page, name) => page.screenshot({ path: join(out, name + '.png') });
const events = page => page.evaluate(() => window.eventsM1);
const time = page => page.evaluate(() => window.audioM1.currentTime);
const playing = (page, min) => page.waitForFunction(({ src, min }) => {
  const a = window.audioM1;
  return a && a.currentSrc === src && !a.paused && !a.seeking && a.readyState >= 3 &&
    a.playbackRate === 1 && a.currentTime >= min;
}, { src: new URL(episode.audioUrl, url).href, min });

async function check(name, test, options = {}) {
  const evidence = { name, media: [], passed: false };
  report.pages.push(evidence);
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, ...options,
  });
  page.setDefaultTimeout(7000);
  page.on('pageerror', error => report.errors.push(error.message));
  page.on('response', response => {
    if (/\.mp3($|\?)/.test(response.url())) evidence.media.push([response.status(), response.url()]);
  });
  try {
    await page.addInitScript(observe);
    await page.goto(url);
    await test(page, evidence);
    const failures = (await events(page)).filter(e => e.type === 'error');
    if (!name.startsWith('missing-recording')) assert.equal(failures.length, 0);
    evidence.passed = true;
    console.log('OK', name);
  } catch (error) {
    report.errors.push(name + ' ' + error.stack);
    console.error(name, error.message);
  } finally {
    evidence.events = await events(page).catch(() => []);
    if (!evidence.passed) await shot(page, name + '-failure').catch(() => {});
    await page.close();
  }
}

async function noQuiz(page) {
  assert.doesNotMatch(await page.locator('body').innerText(), /揭晓|答题|思考题|提交答案|回答问题|迁移练习/);
  assert.equal(await page.locator('[class*="thinking-"], [class*="quiz-"], [aria-label="讲解段落"]').count(), 0);
  assert.equal(await page.evaluate(() => localStorage.getItem('concept-radio-thinking-v1')), null);
}

async function layout(page, result) {
  const { width, height } = page.viewportSize();
  await page.locator('html[data-theme="' + result.name.split('-')[0] + '"]').waitFor();
  await button(page, '开始播放').waitFor();
  await page.evaluate(() => document.fonts.ready);
  const body = await page.locator('body').innerText();
  assert(body.includes(episode.title) && body.includes(episode.cues[0].text), body);
  const progress = page.getByRole('slider', { name: '播放进度' });
  assert(Math.abs(Number(await progress.getAttribute('max')) - episode.duration) < 0.2);
  assert.doesNotMatch(body, /实验室|讲解段落|设置台|选择声线/);
  assert.equal(await page.locator('.listen-transcript:visible, canvas:visible, [role="dialog"]:visible').count(), 0);
  assert(await page.evaluate(w => document.documentElement.scrollWidth <= w && window.scrollY === 0, width));
  await noQuiz(page);
  result.buttons = {};
  for (const name of ['开始播放', '重听', '下一篇']) {
    const box = await button(page, name).boundingBox();
    result.buttons[name] = box;
    assert(box && box.x >= 0 && box.y >= 0 && box.x + box.width <= width && box.y + box.height <= height, name + ' outside viewport');
    assert(box.width >= 44 && box.height >= 44, name + ' too small');
  }
  assert(!(await events(page)).some(e => e.type === 'play'));
  await shot(page, result.name);
}

async function start(page, result) {
  await button(page, '开始播放').waitFor();
  assert(!(await events(page)).some(e => e.type === 'play'));
  const before = await page.evaluate(() => performance.now());
  await tap(page, '开始播放');
  await playing(page, 0.5);
  const first = (await events(page)).find(e => e.type === 'playing');
  result.firstPlayingMs = first.at - before;
  assert(Math.abs(first.duration - episode.duration) < 0.15);
  assert(first.time < 1 && first.rate === 1);
  await shot(page, result.name + '-playing');
}

async function finish(page, result) {
  if (!full) await page.evaluate(() => { window.audioM1.currentTime = window.audioM1.duration - 1.2; });
  await page.waitForFunction(() => window.eventsM1.some(e => e.type === 'ended'), null,
    { timeout: (full ? episode.duration + 20 : 7) * 1000 });
  await page.waitForTimeout(900);
  const trace = await events(page);
  const ends = trace.filter(e => e.type === 'ended');
  assert.equal(ends.length, 1);
  assert(Math.abs(ends[0].time - episode.duration) < 0.15);
  assert(!trace.some(e => e.error || e.type === 'error' || (e.type === 'play' && e.at > ends[0].at)));
  if (full) {
    const begin = trace.find(e => e.type === 'playing');
    result.elapsedSeconds = (ends[0].at - begin.at) / 1000;
    assert(result.elapsedSeconds >= episode.duration - 1);
    assert.equal(trace.filter(e => e.type === 'play').length, 1);
    assert(!trace.some(e => e.at < ends[0].at && (e.type === 'seeking' || e.rate !== 1)));
  }
  await noQuiz(page);
  await shot(page, result.name + '-ended');
}

let savedState;
async function interactions(page, result) {
  await start(page, result);
  for (const tab of ['探索', '我的', '收听']) {
    const before = await time(page);
    const nav = page.locator('.bottom-nav').getByRole('button', { name: tab });
    await nav.tap();
    assert.equal(await nav.getAttribute('aria-current'), 'page');
    await playing(page, before + 0.35);
    if (tab === '我的') {
      const chime = page.locator('label').filter({ hasText: '提示音' }).locator('input[type=checkbox]');
      assert.equal(await chime.isChecked(), false);
      await noQuiz(page);
    }
  }
  assert(!(await events(page)).some(e => ['pause', 'seeking', 'error'].includes(e.type)));
  await tap(page, '暂停');
  await tap(page, '展开全文');
  const lines = page.locator('.listen-sentence');
  assert.deepEqual((await lines.allTextContents()).map(text => text.trim()), episode.cues.map(c => c.text));
  await noQuiz(page);
  const i = Math.floor(episode.cues.length / 2);
  const current = lines.nth(i);
  await current.tap();
  await page.waitForTimeout(500);
  assert.equal(await current.getAttribute('aria-current'), 'true');
  assert(await page.evaluate(() => window.audioM1.paused));
  assert.equal((await events(page)).filter(e => e.type === 'play').length, 1);
  result.seek = await time(page);
  assert(Math.abs(result.seek - episode.cues[i].start) < 0.3);
  await shot(page, 'paused-transcript');
  await tap(page, '重听');
  const target = episode.cues[i - 1];
  await playing(page, target.start + 0.4);
  result.replay = await time(page);
  assert(Math.abs(result.replay - target.start) < 1);
  assert.equal(await lines.nth(i - 1).getAttribute('aria-current'), 'true');
  const transcript = page.locator('.listen-transcript');
  await transcript.evaluate(panel => { panel.scrollTop = 0; });
  await button(page, '回到当前句').waitFor();
  await playing(page, result.replay + 0.3);
  assert.equal(await transcript.evaluate(panel => panel.scrollTop), 0);
  await tap(page, '回到当前句');
  assert(await transcript.evaluate(panel => panel.scrollTop > 0));
  await playing(page, target.start + 1.5);
  await tap(page, '暂停');
  result.before = await time(page);
  await page.waitForFunction(key => {
    const session = JSON.parse(localStorage.getItem(key));
    return window.audioM1.paused && Math.abs(session?.currentTimeSec - window.audioM1.currentTime) < 1;
  }, sessionKey);
  savedState = await page.context().storageState();
  const entry = savedState.origins[0].localStorage.find(item => item.name === sessionKey);
  const session = JSON.parse(entry.value);
  assert.equal(session.currentTermId, episode.termId);
  assert.equal(session.episodeId, episode.episodeId);
  assert.equal(session.contentVersion, episode.revision);
  assert.equal(session.cueId, target.id);
  entry.value = JSON.stringify({ ...session, contentVersion: 'unknown-m1a-fixture' });
  result.beforeReload = await events(page);
  await page.reload();
  await button(page, '开始播放').waitFor();
  await page.waitForTimeout(500);
  assert(!(await events(page)).some(e => e.type === 'play'));
  await shot(page, 'restored');
  await tap(page, '开始播放');
  await playing(page, 0.1);
  result.after = await time(page);
  result.delta = result.after - result.before;
  assert(Math.abs(result.delta) <= 1, 'Restored position differs by ' + result.delta);
  await finish(page, result);
  await tap(page, '从头重播');
  await playing(page, 0.2);
  assert(await time(page) < 1.5, 'Replay should begin at the start');
  await tap(page, '暂停');
}

async function updated(page, result) {
  await page.getByText(/内容已更新/).first().waitFor();
  await shot(page, 'version-mismatch');
  await start(page, result);
  result.from = await time(page);
  assert(result.from < 2);
}

async function missingRecording(page, result) {
  const track = new URL(episode.audioUrl, url).href;
  const unavailable = route => route.fulfill({ status: 404, body: '' });
  await page.route(track, unavailable);
  await tap(page, '开始播放');
  await button(page, '重试').waitFor();
  await page.waitForTimeout(400);
  const failed = await events(page);
  assert(failed.some(e => e.type === 'error' && e.src === track));
  assert(failed.every(e => e.time === 0 && e.type !== 'playing'));
  assert(!await page.evaluate(() => window.speechSynthesis?.speaking));
  result.failureMessage = await page.getByRole('alert').innerText();
  await shot(page, 'missing-recording');
  assert(!((await page.locator('body').innerText()).includes('纯阅读')));
  await page.unroute(track, unavailable);
  await tap(page, result.name === 'missing-recording' ? '重试' : '开始播放');
  await playing(page, 0.3);
  assert(await time(page) < 1.5);
  assert.equal(await page.getByRole('alert').count(), 0);
  await tap(page, '暂停');
}

async function legacy(page, result) {
  const legacyUrl = '/audio/economics/econ-opportunity-cost.mp3';
  await button(page, '开始播放').waitFor();
  await tap(page, '开始播放');
  await page.waitForFunction(src => window.audioM1?.currentSrc.endsWith(src) &&
    window.audioM1.currentTime >= 13.5 && !window.audioM1.paused, legacyUrl);
  result.before = await time(page);
  assert(result.before < 14.5);
  if (result.name === 'legacy-paused') await tap(page, '暂停');
  await page.locator('.bottom-nav').getByRole('button', { name: '探索' }).tap();
  await page.locator('.series-card').filter({ hasText: '每天做的那些选择' })
    .getByRole('button', { name: '收听专题' }).tap();
  await playing(page, 0.3);
  result.after = await time(page);
  assert.equal((await events(page)).filter(e => e.type === 'play' && e.src.endsWith(episode.audioUrl)).length, 1);
  assert(result.after < 2, 'Legacy seconds must not carry over to the new episode');
  await tap(page, '暂停');
  const session = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), sessionKey);
  assert.equal(session.contentVersion, episode.revision);
  assert.equal(session.episodeId, episode.episodeId);
  assert.equal(session.cueId, episode.cues[0].id);
  await noQuiz(page);
}

async function run() {
  report.build = digest(readFileSync('dist/index.html'));
  assert(!existsSync('dist/m1-audio'), 'Archived audio was copied to the release');
  assert(!existsSync('dist/m1/index.html'), 'Old prototype is still in dist');
  assert.equal(episode.termId, 'econ-opportunity-cost');
  assert.match(episode.sha256, /^[a-f0-9]{64}$/);
  browser = await launch();
  report.browser = browser.version();
  server = await preview({
    configFile: false, logLevel: 'error',
    preview: { host: '127.0.0.1', port: 0, open: false },
  });
  url = 'http://127.0.0.1:' + server.httpServer.address().port;
  const response = await fetch(new URL(episode.audioUrl, url));
  assert.equal(response.status, 200);
  const bytes = Buffer.from(await response.arrayBuffer());
  assert.equal(digest(bytes), episode.sha256);
  const range = await fetch(new URL(episode.audioUrl, url), { headers: { Range: 'bytes=1024-2047' } });
  report.range = { status: range.status, contentRange: range.headers.get('content-range') };
  assert.equal(range.status, 206);
  assert.equal(report.range.contentRange, 'bytes 1024-2047/' + bytes.length);
  assert.deepEqual(Buffer.from(await range.arrayBuffer()), bytes.subarray(1024, 2048));
  if (full) {
    await check('natural', async (page, evidence) => {
      await start(page, evidence);
      await finish(page, evidence);
    });
  } else {
    for (const colorScheme of ['light', 'dark']) {
      for (const [width, height] of [[360, 740], [390, 844], [430, 932]]) {
        await check(colorScheme + '-' + width, layout, { viewport: { width, height }, colorScheme, reducedMotion: 'reduce' });
      }
    }
    await check('missing-recording', missingRecording);
    await check('missing-recording-play', missingRecording);
    await check('interaction', interactions);
    if (savedState) {
      await check('updated', updated, { storageState: savedState });
      const storageState = structuredClone(savedState);
      const stored = storageState.origins[0].localStorage.find(item => item.name === sessionKey);
      stored.value = JSON.stringify({ ...JSON.parse(stored.value), sourceId: 'series:starter-principles',
        queueTermIds: ['elec-ohm', episode.termId], cursorIndex: 1, contentVersion: '1.0.0',
        stageIndex: 1, sentenceIndex: 0, currentTimeSec: 13.5, cueOffsetSec: undefined,
        episodeId: undefined, cueId: undefined });
      await check('legacy-paused', legacy, { storageState });
      await check('legacy-playing', legacy, { storageState });
    }
  }
  assert.equal(digest(readFileSync('dist/index.html')), report.build, 'Build changed while testing');
  assert.equal(report.errors.length, 0, 'See errors in report.json');
  report.passed = true;
}

try {
  await run();
} catch (error) {
  report.failure = error.stack;
  throw error;
} finally {
  report.finished = new Date();
  writeFileSync(join(out, 'report.json'), JSON.stringify(report, null, 2));
  console.log(out);
  await browser?.close();
  await server?.close();
}

