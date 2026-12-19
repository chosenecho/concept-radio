// node tests/browser/m2-check.mjs <built internal site> [--four | --six] — never rebuild or edit the input.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { preview } from 'vite';

const four = process.argv[3] === '--four';
const six = process.argv[3] === '--six';
assert(process.argv[2] && !process.argv[2].startsWith('--') && process.argv.length === (four || six ? 4 : 3),
  'Usage: node tests/browser/m2-check.mjs <built site directory> [--four | --six]');
const site = resolve(process.argv[2]);
const index = readFileSync(join(site, 'index.html'));
const root = resolve('.vitest/m2-check');
mkdirSync(root, { recursive: true });
const out = mkdtempSync(join(root, 'run-'));
console.log(out);
const report = { site, four, six, indexSha256: createHash('sha256').update(index).digest('hex'),
  started: new Date(), node: process.version, cases: [], passed: false };
const save = () => writeFileSync(join(out, 'report.json'), JSON.stringify(report, null, 2));

function launch() {
  const require = createRequire(import.meta.url);
  const pkg = process.env.M1_PLAYWRIGHT || ['playwright',
    join(process.env.APPDATA ?? '', 'npm/node_modules/@playwright/cli/node_modules/playwright')]
    .find(p => { try { return Boolean(require.resolve(p)); } catch { return false; } });
  assert(pkg, 'Set M1_PLAYWRIGHT to the installed Playwright package');
  const base = join(process.env.LOCALAPPDATA ?? '', 'ms-playwright/chromium_headless_shell-1228');
  const executablePath = process.env.M1_CHROMIUM ||
    ['', 'chrome-headless-shell-win64'].map(d => join(base, d, 'chrome-headless-shell.exe')).find(existsSync);
  return require(pkg).chromium.launch({ executablePath });
}

// Record native events even when the player replaces its detached Audio element.
function observe() {
  window.eventsM2 = [];
  window.audioM2 = [];
  window.Audio = new Proxy(Audio, {
    construct(target, args) {
      const a = Reflect.construct(target, args);
      const id = window.audioM2.push(a);
      for (const type of ['play', 'playing', 'pause', 'ended', 'error', 'seeking', 'ratechange']) {
        a.addEventListener(type, () => {
          if (type === 'play') window.activeM2 = a;
          window.eventsM2.push({ id, type, src: a.currentSrc || a.src, at: performance.now(),
            time: a.currentTime, rate: a.playbackRate });
        });
      }
      return a;
    },
  });
}

function snapshot() {
  const a = window.activeM2;
  const read = key => JSON.parse(localStorage.getItem('concept-radio-' + key));
  return { title: document.querySelector('.listen-heading h1')?.textContent,
    src: a?.currentSrc, time: a?.currentTime, duration: a?.duration, paused: a?.paused,
    playing: window.audioM2.filter(item => !item.paused).length, events: window.eventsM2,
    session: read('session-v3'), history: read('history-v2'), stars: read('stars-v3') };
}

const button = (scope, name) => scope.getByRole('button', { name, exact: true });
const tap = (page, name) => button(page, name).tap();
const nav = (page, name) => tap(page.getByRole('navigation', { name: '主导航' }), name);
const shot = (page, name) => page.screenshot({ path: join(out, name + '.png') });
async function fit(page, result, name, control) {
  await control.waitFor();
  const size = await control.evaluate(el => {
    const { left, right, top, bottom, width, height } = el.getBoundingClientRect();
    return { left, right, top, bottom, width, height, viewport: innerWidth,
      scroll: document.documentElement.scrollWidth, hit: el.contains(document.elementFromPoint(
        left + width / 2, top + height / 2)) };
  });
  result.layout[name] = size;
  assert.equal(size.viewport, result.width);
  assert(size.scroll <= size.viewport + 1 && size.left >= -1 && size.right <= size.viewport + 1,
    name + ' overflows the viewport');
  assert(size.hit, name + ' is covered or offscreen');
}

async function start(page, result) {
  await tap(page, '开始播放');
  await page.waitForFunction(() => window.activeM2?.currentTime > .35 && !window.activeM2.paused);
  const s = result.first = await page.evaluate(snapshot);
  assert(s.session.episodeId && s.session.queueTermIds.length >= 2, 'Expected a multi-episode site');
  assert.equal(s.session.episodeId, s.session.queueTermIds[0]);
  assert.equal(s.playing, 1);
  assert(s.src.endsWith('.mp3') && Number.isFinite(s.duration));
  return s;
}

async function search(page, result) {
  await nav(page, '探索');
  const input = page.getByRole('searchbox', { name: '搜索概念', exact: true });
  await fit(page, result, 'search', input);
  const term = '机会成本';
  const results = page.getByRole('region', { name: '搜索结果' });
  const match = results.getByText('稀缺与机会成本', { exact: true });
  await input.fill(term);
  await match.waitFor();
  await shot(page, 'search');
  await input.fill('m2-no-match-93817');
  await results.getByText(/没有找到匹配.*m2-no-match-93817/).waitFor();
  await match.waitFor({ state: 'hidden' });
  await input.fill(term);
  await match.waitFor();
  assert.equal(await input.inputValue(), term);
  assert.equal((await page.evaluate(snapshot)).events.length, 0);
}

async function reading(page, result) {
  const first = await start(page, result);
  await tap(page, '展开全文');
  const text = page.getByRole('region', { name: '完整讲稿' });
  await text.getByText('参考来源', { exact: true }).tap();
  await text.getByRole('link').first().waitFor();
  await page.waitForFunction(t => window.activeM2.currentTime > t + .8, first.time);
  await shot(page, 'reading');
  await tap(page, '收起全文');
  await page.locator('.listen-caption-current').waitFor();
  const s = result.afterReading = await page.evaluate(snapshot);
  assert.equal(s.src, first.src);
  assert.equal(s.session.episodeId, first.session.episodeId);
  assert(s.time > first.time + .8 && s.playing === 1 && !s.paused);
  assert.equal(s.events.filter(e => e.type === 'play').length, 1);
  assert(!s.events.some(e => ['pause', 'seeking', 'ended'].includes(e.type)));
}

async function profile(page, result, kind) {
  const first = await start(page, result);
  if (kind === 'stars') {
    await tap(page, '收藏');
    await button(page, '取消收藏').waitFor();
  }
  await page.waitForFunction(() => window.activeM2.currentTime > 2);
  await tap(page, '暂停');
  const saved = result.saved = await page.evaluate(snapshot);
  assert(saved.paused);
  if (kind === 'stars') assert.deepEqual(saved.stars, [first.session.currentTermId]);
  else assert(saved.history.some(h => h.episodeId === first.session.episodeId &&
    h.revision === first.session.contentVersion && h.playedRanges.length > 0));
  await page.reload();
  await button(page, '开始播放').waitFor();
  await nav(page, '我的');
  const label = kind === 'stars' ? /^(我的)?收藏(\s*\d+)?$/ : /^(最近收听|收听历史)(\s*\d+)?$/;
  const entry = page.getByRole('button', { name: label }).or(page.getByRole('tab', { name: label }));
  if (await entry.count()) await entry.first().tap();
  else await page.getByRole('heading', { name: label }).first().waitFor();
  const list = page.getByRole('region', { name: label });
  const expand = button(list, '查看列表');
  if (await expand.isVisible()) await expand.tap();
  // The concept name on a star can differ from its recorded episode title.
  const target = kind === 'stars' ? list.getByRole('button', { name: /^取消收藏「.+」$/ })
    : button(list, '续听「' + first.title + '」');
  await target.waitFor();
  await shot(page, kind);
  const restored = result.restored = await page.evaluate(snapshot);
  assert(!restored.events.some(e => e.type === 'play'));
  await target.tap();
  if (kind === 'stars') {
    await target.waitFor({ state: 'hidden' });
    assert.deepEqual((await page.evaluate(snapshot)).stars, []);
    await nav(page, '收听');
    await button(page, '收藏').waitFor();
  } else {
    await page.waitForFunction(t => window.activeM2?.currentTime > t + .2, saved.time);
    const s = result.resumed = await page.evaluate(snapshot);
    assert.equal(s.src, first.src);
    assert.equal(s.session.episodeId, first.session.episodeId);
    assert.equal(s.title, first.title);
    const resumedAt = s.events.find(e => e.type === 'playing')?.time;
    assert(Math.abs(resumedAt - saved.time) <= 1, 'History started from the wrong offset');
    assert(s.playing === 1 && !s.paused && Math.abs(s.time - saved.time) <= 1);
  }
}

async function panel(page) {
  const dialog = page.getByRole('dialog');
  if (!await dialog.isVisible()) await tap(page, '播放倍速');
  await dialog.waitFor();
  return dialog;
}

async function closePanel(page) {
  const dialog = page.getByRole('dialog');
  if (await dialog.isVisible()) await tap(dialog, '关闭');
  await dialog.waitFor({ state: 'hidden' });
}

async function minutes(page, result) {
  result.settings = [];
  const options = ['15 分钟', '30 分钟', '60 分钟'];
  for (const option of [...options, '关闭定时']) {
    await tap(await panel(page), option);
    await closePanel(page);
    const dialog = await panel(page);
    const active = await dialog.getByRole('button').evaluateAll(buttons => buttons
      .filter(b => b.getAttribute('aria-pressed') === 'true')
      .map(b => b.textContent.trim()));
    const selected = options.filter(name => active.includes(name));
    result.settings.push({ option, selected, text: await dialog.innerText() });
    assert.deepEqual(selected, option === '关闭定时' ? [] : [option]);
    assert.equal(await button(dialog, '关闭定时').isDisabled(), option === '关闭定时');
  }
  await closePanel(page);
  assert.equal((await page.evaluate(snapshot)).events.length, 0);
}

async function sleepEnd(page, result) {
  const first = await start(page, result);
  await tap(await panel(page), '本篇结束');
  await closePanel(page);
  await page.waitForFunction(() => window.eventsM2.some(e => e.type === 'ended'), null,
    { timeout: Math.ceil(first.duration * 1000) + 8000 });
  await page.waitForTimeout(1500);
  const stop = result.stopped = await page.evaluate(snapshot);
  await shot(page, 'timer-end');
  assert.equal(stop.playing, 0);
  assert.equal(stop.events.filter(e => e.type === 'play').length, 1);
  assert.equal(stop.events.filter(e => e.type === 'ended').length, 1);
  assert(!stop.events.some(e => e.type === 'seeking' || e.rate !== 1));
  assert(!stop.session.completed);
  assert.equal(stop.history.find(h => h.episodeId === first.session.episodeId)?.naturalEnds, 1);
  assert.equal(stop.session.episodeId, first.session.episodeId);
  assert.equal(stop.session.cursorIndex, 0);
  const second = first.session.queueTermIds[1];
  await tap(page, '继续收听下一篇');
  await page.waitForFunction(src => window.activeM2?.currentSrc !== src &&
    window.activeM2?.currentTime > .4 && !window.activeM2.paused, first.src);
  const s = result.continued = await page.evaluate(snapshot);
  assert.equal(s.playing, 1);
  assert.equal(s.session.episodeId, second);
  assert.equal(s.session.cursorIndex, 1);
  assert.equal(s.events.filter(e => e.type === 'play').length, 2);
  assert(s.events.some(e => e.type === 'playing' && e.src === s.src));
  const previous = s.history.find(h => h.episodeId === first.session.episodeId);
  assert.equal(previous.naturalEnds, 1);
  assert.equal(previous.manualSkips, 0);
}

const additions = [
  { id: 'diminishing-marginal-utility', term: 'econ-marginal', title: '边际效用递减',
    labels: ['第一杯', '第二杯', '两杯合计'], description: /第一杯.*第二杯.*合计/ },
  { id: 'anchoring-effect', term: 'psy-anchoring', title: '锚定效应',
    labels: ['第一组', '第二组', '同一罐糖', '100颗', '500颗'], description: /糖.*一百.*五百/ },
];
if (six) additions.push(
  { id: 'sunk-cost', term: 'psy-loss-aversion', title: '沉没成本', batch: 'short-04',
    labels: ['电影票50元', '不能退票', '剩下一个半小时'], description: /退.*五十元.*一个半小时/ },
  { id: 'loss-aversion', term: 'psy-loss-aversion', title: '损失厌恶', batch: 'short-04',
    labels: ['平时车费30元', '20元', '40元', '省下10元', '多花10元'], description: /三十元.*二十元.*四十元/ },
);
const ids = ['survivorship-bias', 'opportunity-cost', ...additions.map(item => item.id)];

async function inspectFigure(page, result, item) {
  const transcript = page.getByRole('region', { name: '完整讲稿' });
  const figure = transcript.locator('figure.short-diagram');
  if (!await figure.isVisible()) await transcript.locator('summary').filter({ hasText: '图解' }).tap();
  const image = figure.getByRole('img', { name: item.description });
  await image.waitFor();
  await image.scrollIntoViewIfNeeded();
  await fit(page, result, item.id, image);
  const diagram = result.diagram = await image.evaluate(svg => ({
    label: svg.getAttribute('aria-label'),
    text: [...svg.querySelectorAll('text')].map(node => node.textContent.replace(/\s+/g, '')),
    bars: [...svg.querySelectorAll('rect')].map(node => node.getBBox().width),
    caption: svg.closest('figure').querySelector('figcaption')?.textContent,
  }));
  await figure.screenshot({ path: join(out, item.id + '.png') });
  assert(diagram.caption?.trim());
  for (const label of item.labels) assert(diagram.text.some(t => t.includes(label)), 'Missing ' + label);
  assert.equal(await transcript.locator('.diagram-stage:visible').count(), 0, 'Unexpected generic diagram');
  if (item.term === 'econ-marginal') {
    const [a, b, sumA, sumB] = diagram.bars;
    assert(a > b && b > 0 && sumA === a && sumB === b, 'Expected two positive, diminishing increments');
  } else if (item.term === 'psy-anchoring') {
    assert.deepEqual(diagram.text.filter(t => /^\d+颗$/.test(t)), ['100颗', '500颗']);
    assert(diagram.text.some(t => t.includes('较高')) && diagram.text.some(t => t.includes('较低')));
  }
}

// Use independent contexts so a missing diagram in one item cannot hide the other.
async function additionalEpisode(page, result, item) {
  const first = await start(page, result);
  assert.deepEqual(first.session.queueTermIds, ids, 'Unexpected episode order');
  const index = ids.indexOf(item.id);
  for (const id of ids.slice(1, index + 1)) {
    await tap(page, '下一篇');
    await page.waitForFunction(id => {
      const audio = window.activeM2;
      return audio?.currentSrc.includes('/episodes/' + id + '.') && !audio.paused && audio.currentTime > .35;
    }, id);
  }
  await tap(page, '暂停');
  const s = result.selected = await page.evaluate(snapshot);
  assert.equal(s.title, item.title);
  assert.equal(s.session.currentTermId, item.term);
  assert.equal(s.session.episodeId, item.id);
  assert.equal(s.session.cursorIndex, index);
  assert.equal(s.playing, 0);
  const file = new URL(s.src).pathname.split('/').at(-1);
  const hash = createHash('sha256').update(readFileSync(join(site, 'episodes', file))).digest('hex');
  assert.equal(s.src, origin + '/episodes/' + item.id + '.' + hash.slice(0, 16) + '.mp3');
  result.audioSha256 = hash;
  const lines = readFileSync(join('content', item.batch ?? 'short-03', item.id + '.txt'), 'utf8')
    .split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  assert.equal(lines.length, item.batch === 'short-04' ? 7 : 8);
  await tap(page, '展开全文');
  const cues = page.locator('.listen-transcript .listen-sentence');
  await cues.first().waitFor();
  assert.deepEqual(await cues.allTextContents(), lines);
  await inspectFigure(page, result, item);
  await tap(page, '收起全文');
  await tap(page, '开始播放');
  result.cues = [];
  for (const text of lines) {
    await page.waitForFunction(text => document.querySelector('.listen-caption-current')?.textContent === text &&
      !window.activeM2.paused, text, { timeout: Math.ceil(s.duration * 1000) + 5000 });
    const current = await page.evaluate(snapshot);
    assert.equal(current.src, s.src);
    assert.equal(current.playing, 1);
    assert.equal(current.session.contentVersion, s.session.contentVersion);
    assert(current.time > (result.cues.at(-1)?.time ?? -1));
    result.cues.push({ text, time: current.time });
  }
  await page.waitForFunction(src => window.eventsM2.some(e => e.type === 'ended' && e.src === src),
    s.src, { timeout: Math.ceil(s.duration * 1000) + 5000 });
  const next = ids[index + 1];
  if (next) {
    await page.waitForFunction(id => window.activeM2?.currentSrc.includes('/episodes/' + id + '.') &&
      !window.activeM2.paused && window.activeM2.currentTime > .35, next);
  } else await page.getByText('本组已结束', { exact: true }).waitFor();
  const end = await page.evaluate(snapshot);
  assert.equal(end.session.episodeId, next ?? item.id);
  assert.equal(Boolean(end.session.completed), !next);
  assert.equal(end.playing, next ? 1 : 0);
  const history = end.history.find(h => h.episodeId === item.id && h.revision === s.session.contentVersion);
  assert.equal(history?.naturalEnds, 1);
  assert.equal(history.manualSkips, 0);
}

let browser, server, origin;
async function check(name, width, run) {
  const result = { name, width, layout: {}, errors: [], passed: false };
  report.cases.push(result);
  const page = await browser.newPage({ viewport: { width, height: width === 360 ? 740 : 844 },
    isMobile: true, hasTouch: true, locale: 'zh-CN' });
  page.setDefaultTimeout(6000);
  page.on('pageerror', e => result.errors.push(e.message));
  try {
    await page.addInitScript(observe);
    await page.goto(origin);
    await button(page, '开始播放').waitFor();
    await run(page, result, name);
    assert.deepEqual(result.errors, []);
    result.final = await page.evaluate(snapshot);
    assert(!result.final.events.some(e => e.type === 'error'));
    result.passed = true;
    console.log('OK', name);
  } catch (error) {
    result.errors.push(error.stack);
    result.final = await page.evaluate(snapshot).catch(() => null);
    await shot(page, name + '-failed').catch(() => {});
    console.error('FAIL', name, error.message);
  } finally {
    await page.close();
    save();
  }
}

try {
  browser = await launch();
  report.browser = browser.version();
  server = await preview({ configFile: false, build: { outDir: site }, logLevel: 'error',
    preview: { host: '127.0.0.1', port: 0, open: false } });
  origin = 'http://127.0.0.1:' + server.httpServer.address().port;
  await Promise.all([
    check('timer-end', 390, sleepEnd), check('minutes', 360, minutes),
    check('search', 360, search), check('reading', 360, reading),
    check('stars', 360, profile), check('history', 390, profile),
    ...(four || six ? additions.map(item => check(item.id, 360,
      (page, result) => additionalEpisode(page, result, item))) : []),
    ...[360, 390, 430].map(width => check('width-' + width, width, async (page, result) => {
      for (const name of ['开始播放', '展开全文', '播放倍速', '探索', '我的']) {
        await fit(page, result, name, button(page, name));
      }
      await shot(page, result.name);
    })),
  ]);
  assert(report.cases.every(c => c.passed), 'See report.json');
  report.passed = true;
} catch (e) {
  report.failure = e.stack;
  process.exitCode = 1;
  console.error(e.message);
} finally {
  report.finished = new Date();
  save();
  await browser?.close();
  await server?.close();
}
