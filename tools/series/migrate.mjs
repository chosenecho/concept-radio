// Upgrade an actual listening profile on the same origin. Never prefill storage.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { preview } from 'vite';
import { launch } from './browser.mjs';

const [oldRun, newRun] = process.argv.slice(2);
const digest = file => createHash('sha256').update(readFileSync(file)).digest('hex');
const json = file => JSON.parse(readFileSync(file));
const catalog = folder => {
  assert.equal(json(join(folder, 'input/catalog.json')).scope, 'internal');
  const order = join(folder, 'chapter-order.json');
  return { hash: digest(order), index: digest(join(folder, 'site/index.html')), tracks: json(order) };
};
const old = catalog(oldRun);
const next = catalog(newRun);
const len = old.tracks.length;
assert(len > 6 && len < next.tracks.length);
const identity = e => [e.episodeId, e.termId, e.revision, e.sha256];
assert.deepEqual(old.tracks.map(identity), next.tracks.slice(0, len).map(identity));
assert.equal(old.tracks[4].termId, old.tracks[5].termId);
const base = '.vitest/m3-lead';
mkdirSync(base, { recursive: true });
const out = mkdtempSync(join(base, 'migrate-'));
const report = { prior: old.hash, order: next.hash, oldSite: old.index, site: next.index, count: len,
  started: Date.now(), passed: false, problems: [], cases: {} };
const save = () => writeFileSync(join(out, 'migration.json'), JSON.stringify(report, null, 2));
console.log(out);
const serve = folder => preview({ configFile: false, root: resolve(folder), publicDir: false,
  build: { outDir: resolve(folder, 'site') }, preview: { host: '127.0.0.1', port: 0, open: false, cors: false } });
const servers = [];
const origin = s => 'http://127.0.0.1:' + s.httpServer.address().port;
const button = (page, name) => page.getByRole('button', { name, exact: true });
const title = (p, e) => p.getByRole('heading', { level: 1, name: e.title, exact: true }).waitFor();
const read = p => p.evaluate(() => ({
  session: JSON.parse(localStorage.getItem('concept-radio-session-v3')),
  history: JSON.parse(localStorage.getItem('concept-radio-history-v2') || '[]'),
  label: document.querySelector('h1')?.textContent,
  time: window.media?.currentTime, url: window.media?.currentSrc, ended: window.media?.ended,
  scrub: Number(document.querySelector('#track-scrubber')?.value),
  events: window.trial, origin: location.origin,
}));
const browser = await launch();
async function test(number, finish) {
  const name = finish ? 'natural' : 'paused-' + number;
  const p = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const from = origin(servers[0]), to = origin(servers[1]);
  const item = old.tracks[number - 1], target = finish ? next.tracks[len] : item;
  p.setDefaultTimeout(15000);
  p.on('pageerror', err => report.problems.push(err.message));
  await p.addInitScript(() => {
    window.trial = [];
    window.Audio = new Proxy(Audio, {
      construct(Type, args) {
        const a = Reflect.construct(Type, args);
        for (const type of ['play', 'playing', 'error', 'ended', 'seeking', 'ratechange']) {
          a.addEventListener(type, () => {
            if (type === 'play') window.media = a;
            window.trial.push({ type, at: Date.now(), rate: a.playbackRate, url: a.currentSrc, time: a.currentTime });
          });
        }
        return a;
      },
    });
  });
  await p.goto(from);
  await title(p, old.tracks[0]);
  const play = button(p, '开始播放');
  const pause = button(p, '暂停');
  if (finish) {
    await play.tap();
    const duration = old.tracks.reduce((s, t) => s + t.duration, 0);
    await p.getByText('本组已结束', { exact: true }).waitFor({ timeout: (duration + 40) * 1000 });
    await p.waitForTimeout(700);
  } else {
    for (let i = 1; i < number; i++) {
      await button(p, '下一篇').tap();
      await title(p, old.tracks[i]);
    }
    if (await play.isVisible()) await play.tap();
    await p.waitForFunction(path => window.media?.currentSrc.endsWith(path) && window.media.currentTime > 3,
      item.audioUrl);
    await pause.tap();
    await p.waitForTimeout(750);
  }
  const before = await read(p);
  const run = report.cases[name] = { before };
  save();
  assert.equal(before.session.episodeId, item.episodeId);
  assert.equal(before.session.contentVersion, item.revision);
  if (finish) {
    assert(before.session.completed && before.ended);
    assert(before.events.every(e => e.rate === 1 && !['error', 'seeking', 'ratechange'].includes(e.type)));
    assert.deepEqual(before.events.filter(e => e.type === 'ended').map(e => new URL(e.url).pathname),
      old.tracks.map(e => e.audioUrl));
    assert.equal(before.history.length, len);
    assert(before.history.every(h => h.naturalCompletions === 1 && !h.manualSkips));
  } else assert(before.time > 3 && Math.abs(before.session.currentTimeSec - before.time) <= 1);
  // Only swap the backing server. The document URL, local storage and browser
  // profile remain the same across an actual navigation and an extra refresh.
  await p.route('**/*', route => {
    const u = new URL(route.request().url());
    assert.equal(u.origin, from);
    return route.continue({ url: to + u.pathname + u.search });
  });
  for (const key of ['waiting', 'reloaded']) {
    await p.reload();
    await play.waitFor();
    await p.waitForTimeout(800);
    const waiting = run[key] = await read(p);
    save();
    assert.equal(waiting.origin, from);
    assert.equal(waiting.label, target.title);
    assert.equal(waiting.events.length, 0);
    assert(Math.abs(waiting.scrub - (finish ? 0 : before.time)) < 1);
    assert.equal(waiting.history.length, before.history.length);
  }
  await play.tap();
  await p.waitForFunction(pair => window.media?.currentSrc.endsWith(pair[0]) &&
    !window.media.paused && window.media.currentTime > pair[1] + 1.3, [target.audioUrl, finish ? 0 : before.time]);
  await pause.tap();
  await p.waitForTimeout(800);
  const after = run.after = await read(p);
  save();
  assert.equal(after.events.filter(e => e.type === 'play').length, 1);
  assert(!after.events.some(e => e.type === 'error'));
  assert.equal(after.session.episodeId, target.episodeId);
  assert.equal(after.session.contentVersion, target.revision);
  assert.equal(after.session.cursorIndex, finish ? len : number - 1);
  assert(!after.session.completed);
  assert.equal(after.session.queueTermIds.length, next.tracks.length);
  assert(after.time < (finish ? 0 : before.time) + 5);
  console.log('PASS', name, before.label, '->', after.label, after.time);
  await p.close();
}
try {
  for (const dir of [oldRun, newRun]) servers.push(await serve(dir));
  const status = await Promise.allSettled([test(5, false), test(6, false), test(len, true)]);
  for (const s of status) if (s.status === 'rejected') report.problems.push(s.reason.stack);
  assert.deepEqual(report.problems, []);
  report.passed = true;
} finally {
  report.finished = Date.now();
  save();
  await browser.close();
  await Promise.all(servers.map(s => s.close()));
}
