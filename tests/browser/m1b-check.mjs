// Run from the repository root. All packages and evidence stay in a new local directory.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { preview } from 'vite';

const root = resolve('.vitest/m1b-check');
mkdirSync(root, { recursive: true });
const out = mkdtempSync(join(root, 'run-'));
console.log(out);
const site = join(out, 'site');
const fixture = join(out, 'fixture');
const save = (name, value) => writeFileSync(join(out, name), JSON.stringify(value, null, 2));
const report = { started: new Date(), node: process.version, pages: [], passed: false };
const node = (...args) => execFileSync(process.execPath, args, { encoding: 'utf8', windowsHide: true });

function build() {
  const cli = 'tools/catalog/catalog.mjs';
  node(cli, 'fixture', fixture);
  const catalog = JSON.parse(node(cli, 'compile', fixture));
  report.catalogVersion = catalog.version;
  const episodes = catalog.series.steps.map(step => catalog.episodes.find(e =>
    e.episodeId === step.episodeId && e.revision === step.revision));
  assert.equal(episodes.length, 3);
  assert.equal(new Set(episodes.map(e => e.termId)).size, 1);
  save('order.json', episodes);
  execFileSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--outDir', site], {
    env: { ...process.env, M1B_CATALOG: fixture }, windowsHide: true, stdio: 'inherit',
  });
  node('tools/chapters/build.mjs', site, join(out, 'order.json'));
  report.index = JSON.parse(readFileSync(join(site, 'm1b-chapters/index.json'), 'utf8'));
  return episodes;
}

function launch() {
  const require = createRequire(import.meta.url);
  const paths = process.env.M1_PLAYWRIGHT ? [resolve(process.env.M1_PLAYWRIGHT)] : [
    'playwright', join(process.env.APPDATA ?? '', 'npm/node_modules/@playwright/cli/node_modules/playwright'),
  ];
  const pkg = paths.find(path => {
    try { return Boolean(require.resolve(path)); } catch { return false; }
  });
  assert(pkg, 'Point M1_PLAYWRIGHT at the installed Playwright package');
  const base = join(process.env.LOCALAPPDATA ?? '', 'ms-playwright/chromium_headless_shell-1228');
  const shell = ['', 'chrome-headless-shell-win64'].map(dir => join(base, dir, 'chrome-headless-shell.exe')).find(existsSync);
  return require(pkg).chromium.launch({ executablePath: process.env.M1_CHROMIUM || shell });
}

// Observe native audio including detached elements. Do not simulate time or media events.
function observe() {
  window.trace = [];
  window.observedAudio = [];
  window.Audio = new Proxy(Audio, {
    construct(target, args) {
      const a = Reflect.construct(target, args);
      window.observedAudio.push(a);
      for (const type of ['play', 'playing', 'pause', 'seeking', 'ended', 'error', 'ratechange', 'waiting']) {
        a.addEventListener(type, () => {
          if (type === 'play') window.activeAudio = a;
          window.trace.push({ type, at: performance.now(), src: a.currentSrc || a.src,
            time: a.currentTime, duration: a.duration, rate: a.playbackRate });
        });
      }
      return a;
    },
  });
}

function snapshot() {
  const a = window.activeAudio;
  const slider = document.querySelector('#track-scrubber');
  const text = selector => document.querySelector(selector)?.textContent;
  return {
    title: text('.listen-heading h1'), next: text('.listen-next-title'), caption: text('.listen-caption-current'),
    value: slider?.valueAsNumber, max: Number(slider?.max),
    src: a?.currentSrc, time: a?.currentTime, paused: a?.paused, rate: a?.playbackRate,
    playingCount: window.observedAudio.filter(audio => !audio.paused).length,
    session: JSON.parse(localStorage.getItem('concept-radio-session-v3')),
    history: JSON.parse(localStorage.getItem('concept-radio-history-v2') ?? '[]'),
    trace: window.trace,
  };
}

let episodes, browser, server, origin;
const tap = (page, name) => page.getByRole('button', { name, exact: true }).tap();
const near = (actual, expected, tolerance) =>
  assert(Math.abs(actual - expected) <= tolerance, 'Expected ' + expected + ' ± ' + tolerance + ', got ' + actual);
const waitCue = (page, cue) => page.waitForFunction(text =>
  document.querySelector('.listen-caption-current')?.textContent === text &&
  window.activeAudio && !window.activeAudio.paused && document.querySelector('#track-scrubber')?.valueAsNumber >= .5,
cue.text);

async function natural(page, result, mode) {
  await tap(page, '开始播放');
  result.samples = [];
  for (const [i, episode] of episodes.entries()) {
    for (const cue of episode.cues) {
      await waitCue(page, cue);
      const s = await page.evaluate(snapshot);
      result.samples.push(s);
      assert.equal(s.title, episode.title);
      assert.equal(s.caption, cue.text);
      assert.equal(s.next, episodes[i + 1] ? '下一篇 · ' + episodes[i + 1].title : undefined);
      assert.equal(s.session.currentTermId, episode.termId);
      assert.equal(s.session.episodeId, episode.episodeId);
      assert.equal(s.session.contentVersion, episode.revision);
      assert.equal(s.session.cursorIndex, i);
      assert.deepEqual(s.session.queueTermIds, episodes.map(e => e.episodeId));
      assert.equal(s.rate, 1);
      if (mode === 'blob') {
        assert(s.src.startsWith('blob:' + origin + '/'));
        assert.equal(s.src, result.samples[0].src);
      } else assert.equal(s.src, origin + (mode === 'merged' ? report.index.url : episode.audioUrl));
      near(s.max, episode.duration, .2);
      near(s.value, s.time - (mode ? report.index.chapters[i].start : 0), .5);
      assert(s.value >= cue.start - .3 && s.value < cue.end + .3);
    }
  }
  await page.getByText('本组已结束', { exact: true }).waitFor();
  await page.waitForTimeout(700);
  const { trace, history, paused, title } = result.ended = await page.evaluate(snapshot);
  assert(paused);
  assert.equal(title, episodes.at(-1).title);
  assert.equal(trace.filter(e => e.type === 'play').length, mode ? 1 : 3);
  const ends = trace.filter(e => e.type === 'ended');
  assert.equal(ends.length, mode ? 1 : 3);
  assert(!trace.some(e => e.rate !== 1 || e.type === 'error' || e.type === 'seeking'));
  result.elapsed = (ends.at(-1).at - trace.find(e => e.type === 'playing').at) / 1000;
  assert(result.elapsed >= report.index.chapters.at(-1).end - 1);
  assert.equal(history.length, 3);
  for (const e of episodes) {
    const h = history.find(row => row.episodeId === e.episodeId && row.revision === e.revision);
    assert.equal(h.termId, e.termId);
    assert.equal(h.naturalEnds, 1);
    assert.equal(h.naturalCompletions, 1);
    assert.equal(h.manualSkips, 0);
    assert(h.maxCoverageRatio >= .9);
  }
  if (!mode) await replayCompletedGroup(page, result);
}

async function replayCompletedGroup(page, result) {
  const first = episodes[0];
  const last = episodes.at(-1);
  const ended = page.getByText('本组已结束', { exact: true });
  const replay = page.getByRole('button', { name: '重新收听本组', exact: true });
  const checkEnd = async key => {
    await ended.waitFor();
    await replay.waitFor();
    const state = result[key] = await page.evaluate(snapshot);
    assert.equal(state.title, last.title);
    assert.equal(state.session.completed, true);
    assert.equal(state.session.episodeId, last.episodeId);
    assert.equal(state.session.contentVersion, last.revision);
    assert.equal(state.session.cursorIndex, episodes.length - 1);
    assert.deepEqual(state.session.queueTermIds, episodes.map(e => e.episodeId));
    // A freshly restored page may not have constructed any audio yet.
    assert.equal(state.playingCount, 0);
    assert(!state.trace.some(e => ['play', 'playing', 'error'].includes(e.type)));
  };
  assert.equal(result.ended.session.completed, true);
  await page.reload();
  await checkEnd('restoredEnd');
  await tap(page, '去探索');
  await page.locator('.explore-screen').waitFor();
  const nav = page.getByRole('navigation', { name: '主导航' });
  await nav.getByRole('button', { name: '收听', exact: true }).tap();
  await checkEnd('returnedEnd');

  await replay.tap();
  await waitCue(page, first.cues[0]);
  await ended.waitFor({ state: 'hidden' });
  const s = result.replayed = await page.evaluate(snapshot);
  assert.equal(s.title, first.title);
  assert.equal(s.session.episodeId, first.episodeId);
  assert.equal(s.session.contentVersion, first.revision);
  assert.equal(s.session.cursorIndex, 0);
  assert(!s.session.completed);
  assert.deepEqual(s.session.queueTermIds, episodes.map(e => e.episodeId));
  assert.equal(s.src, origin + first.audioUrl);
  assert.equal(s.playingCount, 1);
  assert.equal(s.paused, false);
  assert.equal(s.rate, 1);
  const starts = s.trace.filter(e => e.type === 'play');
  assert.equal(starts.length, 1);
  near(starts[0].time, 0, .5);
  assert(s.trace.some(e => e.type === 'playing' && e.src === s.src));
  assert(!s.trace.some(e => e.type === 'error'));
  assert(s.time > starts[0].time && s.time < first.cues[0].end);
  near(s.value, s.time, .5);
}

async function resume(page, result) {
  await tap(page, '开始播放');
  await waitCue(page, episodes[0].cues[0]);
  const box = await page.locator('#track-scrubber').boundingBox();
  await page.touchscreen.tap(box.x + box.width * .89, box.y + box.height / 2);
  await waitCue(page, episodes[1].cues[0]);
  await page.waitForFunction(() => document.querySelector('#track-scrubber').valueAsNumber >= 2);
  await tap(page, '暂停');
  const saved = result.saved = await page.evaluate(snapshot);
  assert(saved.paused && saved.trace.some(e => e.type === 'seeking'));
  assert.equal(saved.session.episodeId, episodes[1].episodeId);
  near(saved.session.currentTimeSec, saved.time, .5);
  const first = saved.history.find(h => h.episodeId === episodes[0].episodeId);
  assert.equal(first.naturalEnds, 1);
  assert.equal(first.naturalCompletions, 0);
  assert(first.maxCoverageRatio < .5);
  await page.reload();
  await page.getByRole('button', { name: '开始播放', exact: true }).waitFor();
  const restored = result.restored = await page.evaluate(snapshot);
  assert.equal(restored.title, episodes[1].title);
  assert(!restored.trace.some(e => e.type === 'play'));
  near(restored.value, saved.time, 1);
  await tap(page, '开始播放');
  await waitCue(page, episodes[1].cues[0]);
  const playing = result.resumed = await page.evaluate(snapshot);
  assert.equal(playing.src, origin + episodes[1].audioUrl);
  near(playing.time, saved.time, 1);
  await tap(page, '下一篇');
  await waitCue(page, episodes[2].cues[0]);
  const skipped = (await page.evaluate(snapshot)).history.find(h => h.episodeId === episodes[1].episodeId);
  assert.equal(skipped.manualSkips, 1);
  assert.equal(skipped.naturalCompletions, 0);
  assert.equal(skipped.naturalEnds, 0);
}

async function check(name, mode, test) {
  const result = { name, media: [], errors: [], passed: false };
  report.pages.push(result);
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  page.setDefaultTimeout(12000);
  page.on('pageerror', e => result.errors.push(e.message));
  page.on('response', r => {
    if (/\.mp3$/.test(r.url())) result.media.push([r.status(), r.url()]);
  });
  try {
    await page.addInitScript(observe);
    if (name === 'mismatch') {
      const index = structuredClone(report.index);
      index.chapters[1].revision += '-stale';
      await page.route('**/m1b-chapters/index.json', route => {
        result.injected = true;
        return route.fulfill({ json: index });
      });
    }
    await page.goto(origin + (mode ? '/?transport=' + mode : '/'));
    await test(page, result, mode);
    assert.deepEqual(result.errors, []);
    result.passed = true;
    console.log('OK', name);
  } catch (error) {
    result.errors.push(error.stack);
    console.error(name, error.stack);
    await page.screenshot({ path: join(out, name + '.png') }).catch(() => {});
  } finally {
    result.final = await page.evaluate(snapshot).catch(() => null);
    await page.close();
  }
}

try {
  episodes = build();
  browser = await launch();
  report.browser = browser.version();
  server = await preview({ configFile: false, build: { outDir: site }, logLevel: 'error',
    preview: { host: '127.0.0.1', port: 0, open: false } });
  origin = 'http://127.0.0.1:' + server.httpServer.address().port;
  await Promise.all(['', 'merged', 'blob'].map(mode => check(mode || 'individual', mode, natural)));
  await Promise.all([check('resume', '', resume), check('mismatch', 'merged', async (page, result) => {
    await tap(page, '开始播放');
    await waitCue(page, episodes[0].cues[0]);
    assert(result.injected);
    assert.equal((await page.evaluate(snapshot)).src, origin + episodes[0].audioUrl);
  })]);
  assert(report.pages.every(p => p.passed), 'See report.json');
  report.passed = true;
} catch (error) {
  report.failure = error.stack;
  throw error;
} finally {
  report.finished = new Date();
  save('report.json', report);
  await browser?.close();
  await server?.close();
}
