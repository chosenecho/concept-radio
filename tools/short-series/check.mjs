// Verify the isolated site produced by build.mjs using the real media clock.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { batchesThrough, checkReviewed, editorialRows, prepareChapters } from '../series/series.mjs';
import { createRequire } from 'node:module';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { preview } from 'vite';

const dir = resolve(process.argv[2]);
const site = join(dir, 'site');
const { episodes, version, scope } = JSON.parse(readFileSync(join(dir, 'input/catalog.json'), 'utf8'));
assert.equal(scope, 'internal');
// Opt-in, only for an isolated, local, approved build. Never alter the default transport.
const transports = process.argv.includes('--transports');
let combined;
if (transports) {
  const index = join(site, 'm1b-chapters/index.json');
  if (!existsSync(index) && batchesThrough(version).length === 0) prepareChapters(dir);
  combined = JSON.parse(readFileSync(index, 'utf8'));
  assert.match(combined.url, /^\/m1b-chapters\/[a-f0-9]{16}\.mp3$/);
  const data = readFileSync(join(site, combined.url));
  assert.equal(combined.bytes, data.length);
  assert.equal(combined.sha256, createHash('sha256').update(data).digest('hex'));
  assert.deepEqual(combined.chapters.map(c => [c.key, c.url, c.sha256]),
    episodes.map(e => [e.episodeId, e.audioUrl, e.sha256]));
}
const ids = ['survivorship-bias', 'opportunity-cost'];
if (episodes.length >= 4) ids.push('diminishing-marginal-utility', 'anchoring-effect');
if (episodes.length >= 6) ids.push('sunk-cost', 'loss-aversion');
for (const batch of batchesThrough(version)) {
  const reviews = JSON.parse(readFileSync(join('content', batch, 'approval.json'), 'utf8')).episodes;
  for (const row of editorialRows(batch)) {
    const item = episodes[ids.length];
    const track = JSON.parse(readFileSync(join('.vitest', batch, row.episodeId + '.json'), 'utf8'));
    checkReviewed(row, track, reviews[row.episodeId]);
    assert.deepEqual(item.cues, track.cues);
    assert.equal(item.sha256, track.sha256);
    ids.push(row.episodeId);
  }
}
assert.deepEqual(episodes.map(e => e.episodeId), ids);
assert(episodes.slice(0, 4).every(e => e.cues.length === 8));
for (const e of episodes.slice(4, 6)) {
  assert.equal(e.termId, 'psy-loss-aversion');
  const lines = readFileSync(join('content/short-04', e.episodeId + '.txt'), 'utf8').trim().split(/\r?\n/).filter(Boolean);
  assert.deepEqual(e.cues.map(c => c.text), lines);
}
const require = createRequire(import.meta.url);
const pkg = process.env.M1_PLAYWRIGHT || ['playwright',
  join(process.env.APPDATA ?? '', 'npm/node_modules/@playwright/cli/node_modules/playwright')]
  .find(p => { try { return Boolean(require.resolve(p)); } catch { return false; } });
assert(pkg, 'Set M1_PLAYWRIGHT to the installed Playwright package');
const chrome = join(process.env.LOCALAPPDATA ?? '', 'ms-playwright/chromium_headless_shell-1228');
const executablePath = process.env.M1_CHROMIUM ||
  ['', 'chrome-headless-shell-win64'].map(d => join(chrome, d, 'chrome-headless-shell.exe')).find(existsSync);
const browser = await require(pkg).chromium.launch({ executablePath });
const sha = path => createHash('sha256').update(readFileSync(path)).digest('hex');
const report = { browser: browser.version(), version, startedAt: Date.now(), indexSha256: sha(join(site, 'index.html')),
  catalogSha256: sha(join(dir, 'input/catalog.json')),
  orderSha256: existsSync(join(dir, 'chapter-order.json')) ? sha(join(dir, 'chapter-order.json')) : undefined,
  cues: [], errors: [], passed: false };
const button = (page, name) => page.getByRole('button', { name, exact: true });
const snapshot = () => ({
  session: JSON.parse(localStorage.getItem('concept-radio-session-v3')),
  history: JSON.parse(localStorage.getItem('concept-radio-history-v2') || '[]'),
  title: document.querySelector('.listen-heading h1')?.textContent,
  time: window.active?.currentTime, url: window.active?.currentSrc, events: window.events,
});
let server;
try {
  server = await preview({ configFile: false, build: { outDir: site },
    preview: { host: '127.0.0.1', port: 0, open: false } });
  const origin = 'http://127.0.0.1:' + server.httpServer.address().port;
  async function open(url = origin) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    page.setDefaultTimeout(15000);
    page.on('pageerror', e => report.errors.push(e.message));
    await page.addInitScript(() => {
      window.events = [];
      window.Audio = new Proxy(Audio, {
        construct(target, args) {
          const a = Reflect.construct(target, args);
          for (const type of ['play', 'playing', 'ended', 'error', 'seeking', 'waiting', 'stalled', 'ratechange']) {
            a.addEventListener(type, () => {
              if (type === 'play') window.active = a;
              window.events.push({ type, at: performance.now(), url: a.currentSrc, rate: a.playbackRate });
            });
          }
          return a;
        },
      });
    });
    await page.goto(url);
    return page;
  }
  async function natural(mode = '') {
    const run = mode ? (report[mode] = { cues: [] }) : report;
    const page = await open(mode ? origin + '/?transport=' + mode : origin);
    if (mode === 'blob') {
      run.lateMedia = [];
      page.on('request', request => {
        if (run.offlineAt !== undefined && /^https?:.*\.mp3(?:\?|$)/.test(request.url())) {
          run.lateMedia.push(request.url());
        }
      });
    }
    await button(page, '开始播放').waitFor();
    await page.evaluate(() => addEventListener('click', () => { window.tappedAt = performance.now(); },
      { capture: true, once: true }));
    await button(page, '开始播放').tap();
    for (const [index, e] of episodes.entries()) {
      const chapter = mode && combined.chapters[index];
      for (const cue of e.cues) {
        await page.waitForFunction(text => document.querySelector('.listen-caption-current')?.textContent === text &&
          window.active && !window.active.paused, cue.text);
        const s = await page.evaluate(snapshot);
        if (mode === 'blob') {
          assert(s.url.startsWith('blob:' + origin + '/'));
          run.url ??= s.url;
          assert.equal(s.url, run.url);
          if (run.offlineAt === undefined) {
            // Drop network access only for this browser context. Keep the
            // individual and streaming modes online as independent controls.
            run.offlineAt = s.time;
            await page.context().setOffline(true);
            await page.waitForFunction(() => !navigator.onLine);
          }
        } else assert.equal(s.url, origin + (mode ? combined.url : e.audioUrl));
        assert.equal(s.title, e.title);
        const time = s.time - (chapter ? chapter.start : 0);
        assert(time >= cue.start - .3 && time < cue.end + .3);
        run.cues.push({ id: cue.id, time });
      }
      if ((index + 1) % 6 === 0) console.log(mode || 'single', index + 1, e.episodeId, run.cues.length, 'cues');
    }
    const end = page.getByText('本组已结束', { exact: true });
    await end.waitFor();
    await page.waitForTimeout(500);
    const s = run.end = await page.evaluate(snapshot);
    run.tappedAt = await page.evaluate(() => window.tappedAt);
    run.firstPlayingMs = s.events.find(e => e.type === 'playing').at - run.tappedAt;
    assert(run.firstPlayingMs >= 0);
    if (mode === 'blob') {
      run.offlineAtEnd = await page.evaluate(() => !navigator.onLine);
      assert(run.offlineAtEnd && run.offlineAt < 2);
      assert.deepEqual(run.lateMedia, []);
    }
    assert(s.session.completed);
    assert.equal(s.history.length, episodes.length);
    for (const e of episodes) {
      const matching = s.history.filter(h => h.episodeId === e.episodeId && h.termId === e.termId);
      assert.equal(matching.length, 1, 'History must distinguish ' + e.episodeId);
      assert(matching[0].maxCoverageRatio > .95, e.episodeId);
    }
    assert(s.history.every(h => h.naturalCompletions === 1 && h.naturalEnds === 1 && !h.manualSkips));
    for (const type of ['play', 'ended']) assert.equal(s.events.filter(e => e.type === type).length, mode ? 1 : episodes.length);
    assert(s.events.every(e => e.rate === 1 && !['error', 'seeking'].includes(e.type)));
    run.elapsedSeconds = (s.events.findLast(e => e.type === 'ended').at - s.events.find(e => e.type === 'playing').at) / 1000;
    assert(run.elapsedSeconds >= episodes.reduce((sum, e) => sum + e.duration, 0) - 1);
    if (mode) return;
    await page.reload();
    await end.waitFor();
    await page.waitForTimeout(500);
    assert.equal((await page.evaluate(snapshot)).events.length, 0);
    await page.screenshot({ path: join(dir, 'end.png') });
    await button(page, '重新收听本组').tap();
    await page.waitForFunction(() => window.active?.currentTime > .5);
    const first = report.replay = await page.evaluate(snapshot);
    assert.equal(first.url, origin + episodes[0].audioUrl);
    assert(!first.session.completed && first.session.cursorIndex === 0);
    await page.reload();
    await button(page, '开始播放').waitFor();
    assert(!(await end.isVisible()));
  }
  async function resume() {
    const page = await open();
    await button(page, '开始播放').tap();
    await page.waitForFunction(() => window.active?.currentTime > .5);
    await button(page, '下一篇').tap();
    await page.waitForFunction(url => window.active?.currentSrc === url && window.active.currentTime > 2,
      origin + episodes[1].audioUrl);
    await button(page, '暂停').tap();
    const before = await page.evaluate(snapshot);
    await page.reload();
    await button(page, '开始播放').waitFor();
    assert.equal((await page.evaluate(snapshot)).events.length, 0);
    await button(page, '开始播放').tap();
    await page.waitForFunction(() => window.active && !window.active.paused && window.active.currentTime > .1);
    const after = await page.evaluate(snapshot);
    assert.equal(before.url, after.url);
    report.resume = { before: before.time, after: after.time };
    assert(Math.abs(after.time - before.time) <= 1);
    await page.close();
  }
  // Serve the previous catalog at the same browser origin so the app migrates
  // its own real storage in both directions. Do not seed or edit any history.
  async function switchBuilds() {
    if (!process.argv[3] || process.argv[3] === '--transports') return;
    const old = await preview({ configFile: false, build: { outDir: resolve(process.argv[3]) },
      preview: { host: '127.0.0.1', port: 0, open: false } });
    const previous = 'http://127.0.0.1:' + old.httpServer.address().port;
    try {
      const page = await open(previous);
      const play = button(page, '开始播放');
      await play.tap();
      await page.waitForFunction(() => window.active?.currentTime > 1);
      await button(page, '暂停').tap();
      const original = await page.evaluate(snapshot);
      const versions = report.switches = [original.session.contentVersion];
      for (const target of [origin, previous]) {
        await page.unroute('**/*');
        if (target === origin) {
          await page.route('**/*', async route => {
            const url = new URL(route.request().url());
            assert.equal(url.origin, previous);
            await route.continue({ url: origin + url.pathname + url.search });
          });
        }
        await page.reload();
        await page.getByText('内容已更新，将从头播放', { exact: true }).waitFor();
        await play.waitFor();
        const paused = await page.evaluate(snapshot);
        assert.equal(paused.title, original.title);
        assert(!paused.events.some(e => e.type === 'play'));
        assert.equal(await page.locator('#track-scrubber').inputValue(), '0');
        await play.tap();
        await page.waitForFunction(() => window.active?.currentTime > .5);
        await button(page, '暂停').tap();
        const s = await page.evaluate(snapshot);
        assert.equal(s.session.episodeId, 'opportunity-cost');
        assert(!s.session.completed);
        assert.notEqual(s.session.contentVersion, versions.at(-1));
        versions.push(s.session.contentVersion);
        assert.equal(new URL(s.url).pathname, target === origin ? episodes[1].audioUrl : new URL(original.url).pathname);
      }
      assert.equal(versions[0], versions[2]);
      await page.close();
    } finally {
      await old.close();
    }
  }
  await Promise.all([natural(), resume(), switchBuilds(),
    ...(transports ? [natural('merged'), natural('blob')] : [])]);
  assert.deepEqual(report.errors, []);
  report.passed = true;
  console.log('PASS', report.cues.length, report.resume);
} finally {
  report.finishedAt = Date.now();
  writeFileSync(join(dir, 'playback.json'), JSON.stringify(report, null, 2));
  await browser.close();
  await server?.close();
}
