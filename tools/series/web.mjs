// Real taps, visible text and rendered pixels from the isolated internal build.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { launch } from './browser.mjs';

const [run, port, proof, oldRun] = process.argv.slice(2);
assert(/^\d+$/.test(port) && Number(port) > 1023 && Number(port) < 65536);
const origin = 'http://127.0.0.1:' + port;
const json = file => JSON.parse(readFileSync(file, 'utf8'));
const catalog = json(join(run, 'input/catalog.json'));
const { episodes, version } = catalog;
assert.equal(catalog.scope, 'internal');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const html = readFileSync(join(run, 'site/index.html'));
assert.equal(sha(await (await fetch(origin)).text()), sha(html));
const index = 'm1b-chapters/index.json';
assert.equal(sha(await (await fetch(origin + '/' + index)).text()), sha(readFileSync(join(run, 'site', index))));
const browser = await launch();
const report = { version, index: sha(html), browser: browser.version(), chapters: [], upgrades: [], faults: [] };
const button = (page, name) => page.getByRole('button', { name, exact: true });
const heading = (page, title) => page.getByRole('heading', { level: 1, name: title, exact: true });
const summary = (page, name) => page.locator('.listen-notes summary').filter({ hasText: name });
async function open() {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true,
    hasTouch: true, reducedMotion: 'no-preference', colorScheme: 'light' });
  page.setDefaultTimeout(8500);
  page.on('pageerror', e => report.faults.push(e.message));
  page.on('response', r => { if (r.status() >= 400) report.faults.push([r.status(), r.url()]); });
  page.on('console', m => { if (m.type() === 'error') report.faults.push(m.text()); });
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin === origin || url.protocol === 'data:') return route.continue();
    report.faults.push(url.origin);
    return route.abort();
  });
  return page;
}

async function drawPhases(page, episode, dir) {
  const phases = [];
  let previous;
  const stage = page.locator('.diagram-stage.is-dynamic[role="img"]');
  for (const [number, part] of ['core', 'flow', 'system'].entries()) {
    const paragraph = episode.diagramParts.indexOf(part);
    assert(paragraph >= 0);
    const i = episode.cues.findIndex(c => c.paragraph === paragraph);
    assert(i >= 0);
    const cue = page.locator('.listen-sentence').nth(i);
    await cue.tap();
    await page.locator('.listen-sentence[aria-current="true"]').filter({ hasText: episode.cues[i].text }).waitFor();
    await stage.waitFor();
    assert.equal(await stage.getAttribute('aria-label'), episode.title + ' 动态直观演进图');
    await stage.scrollIntoViewIfNeeded();
    await page.waitForTimeout(390);
    const { width, height, frame, alpha, motion, interval } = await stage.locator('canvas').evaluate(async canvas => {
      const { width, height } = canvas;
      const sample = () => canvas.getContext('2d').getImageData(0, 0, width, height).data;
      const from = performance.now();
      const a = sample();
      await new Promise(r => setTimeout(r, 400));
      const b = sample();
      const interval = performance.now() - from;
      let alpha = 0, motion = 0, binary = '';
      for (let j = 0; j < a.length; j += 4) {
        if (a[j + 3]) ++alpha;
        if (a[j] !== b[j] || a[j + 1] !== b[j + 1] || a[j + 2] !== b[j + 2] || a[j + 3] !== b[j + 3]) ++motion;
      }
      for (let j = 0; j < a.length; j += 8192) binary += String.fromCharCode(...a.subarray(j, j + 8192));
      return { width, height, frame: btoa(binary), alpha, motion, interval };
    });
    const current = Buffer.from(frame, 'base64');
    let changed = null;
    if (previous) {
      assert.equal(previous.length, current.length);
      changed = 0;
      for (let j = 0; j < current.length; j += 4) if (previous.readUInt32LE(j) !== current.readUInt32LE(j)) ++changed;
    }
    previous = current;
    phases.push({ part, cue: episode.cues[i].id, width, height, alpha, motion, interval, changed });
    await stage.screenshot({ path: join(dir, 'phase-' + number + '-' + part + '.png') });
    assert(alpha > 0 && motion > 0 && (changed === null || changed > 0), JSON.stringify(phases));
  }
  return phases;
}

async function staticDiagram(page, dir) {
  const figure = page.locator('figure.short-diagram');
  const svg = figure.locator('svg[role="img"]');
  await svg.waitFor();
  await figure.scrollIntoViewIfNeeded();
  const result = await svg.evaluate(node => {
    const rect = node.getBoundingClientRect();
    const clipped = [...node.querySelectorAll('text')].filter(text => {
      const b = text.getBoundingClientRect();
      return b.left < rect.left - 1 || b.top < rect.top - 1 || b.right > rect.right + 1 || b.bottom > rect.bottom + 1;
    }).map(t => t.textContent);
    return { label: node.getAttribute('aria-label'), clipped, width: rect.width, height: rect.height };
  });
  result.caption = await figure.locator('figcaption').innerText();
  await figure.screenshot({ path: join(dir, 'light.png') });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.waitForTimeout(260);
  await figure.screenshot({ path: join(dir, 'dark.png') });
  await page.emulateMedia({ colorScheme: 'light' });
  assert(result.label && result.caption && result.width > 0 && result.height > 0);
  if (result.clipped.length) report.faults.push({ dir, clipped: result.clipped });
  return result;
}

async function upgrade(snapshot, condition, expected) {
  // Seed only an isolated test origin with a real prior playback's terminal snapshot or a named mutation.
  const page = await open();
  await page.goto(origin + '/manifest.json');
  await page.evaluate(s => localStorage.setItem('concept-radio-session-v3', JSON.stringify(s)), snapshot);
  await page.addInitScript(() => {
    window.testPlays = 0;
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (...args) {
      window.testPlays++;
      window.testAudio = this;
      return play.apply(this, args);
    };
  });
  await page.goto(origin);
  await button(page, '开始播放').waitFor();
  await page.waitForTimeout(600);
  const title = await page.locator('.listen-heading h1').innerText();
  const plays = await page.evaluate(() => window.testPlays);
  report.upgrades.push({ condition, title, plays });
  assert.equal(plays, 0);
  if (expected) {
    assert.equal(title, expected.title);
    await page.screenshot({ path: join(proof, 'upgrade.png') });
    await button(page, '开始播放').tap();
    await button(page, '暂停').waitFor();
    await page.waitForFunction(url => window.testAudio?.currentSrc === url &&
      !window.testAudio.paused && window.testAudio.currentTime > .8, origin + expected.audioUrl);
    await button(page, '暂停').tap();
    await page.waitForFunction(id => {
      const s = JSON.parse(localStorage.getItem('concept-radio-session-v3'));
      return s?.episodeId === id && s.currentTimeSec > .25;
    }, expected.episodeId);
  } else assert.notEqual(title, episodes[snapshot.queueTermIds.length].title);
  await page.close();
}

mkdirSync(proof, { recursive: true });
try {
  const page = await open();
  await page.goto(origin);
  await button(page, '开始播放').waitFor();
  await page.screenshot({ path: join(proof, 'opening.png') });
  for (const [index, episode] of episodes.entries()) {
    const dir = join(proof, episode.episodeId);
    mkdirSync(dir, { recursive: true });
    if (index) await button(page, '下一篇').tap();
    await heading(page, episode.title).waitFor();
    if (index) {
      await page.waitForTimeout(240);
      const pause = button(page, '暂停');
      if (await pause.isVisible()) await pause.tap();
    }
    await button(page, '展开全文').tap();
    const sentences = page.locator('.listen-sentence');
    await sentences.first().waitFor();
    assert.deepEqual(await sentences.allTextContents(), episode.cues.map(c => c.text));
    for (const name of ['参考来源', '补充说明', '概念图解']) {
      const el = summary(page, name);
      if (!await el.evaluate(item => item.parentElement.open)) await el.tap();
    }
    const sources = page.locator('.listen-notes a');
    assert.deepEqual(await sources.evaluateAll(links => links.map(a => a.getAttribute('href'))),
      episode.sources.map(s => s.url));
    const notes = await page.locator('.listen-notes').innerText();
    for (const line of episode.deconstruct) assert(notes.includes(line), line);
    const row = { title: episode.title, id: episode.episodeId, cues: episode.cues.length, sources: episode.sources.length };
    if (index < 2) row.phases = await drawPhases(page, episode, dir);
    else row.diagram = await staticDiagram(page, dir);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert(overflow <= 1, 'Page overflow ' + episode.episodeId);
    report.chapters.push(row);
    console.log(index + 1, episode.episodeId, 'ok');
  }
  await page.close();
  if (oldRun) {
    const original = json(join(oldRun, 'playback.json')).end.session;
    assert(original.completed && original.queueTermIds.length < episodes.length);
    await upgrade(original, 'previous-end', episodes[original.queueTermIds.length]);
    await upgrade({ ...original, contentVersion: 'different-cut' }, 'changed-cut');
    await upgrade({ ...original, sourceId: 'other' }, 'wrong-source');
    await upgrade({ ...original, completed: false, currentTimeSec: 2 }, 'partial');
    await upgrade({ ...original, queueTermIds: [...original.queueTermIds].reverse() }, 'reordered');
  }
  assert.deepEqual(report.faults, []);
  report.passed = true;
} finally {
  await browser.close();
  writeFileSync(join(proof, 'web.json'), JSON.stringify(report, null, 2) + '\n');
}
