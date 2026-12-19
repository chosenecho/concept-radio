// Probe the two cuts attached to the same concept, using the real reviewed site.
import { launch, serve } from './browser.mjs';
import assert from 'node:assert/strict';
import { join, resolve } from 'node:path';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const root = resolve(process.argv[2]);
const site = join(root, 'site');
const { episodes } = JSON.parse(readFileSync(join(root, 'input/catalog.json'), 'utf8'));
const [ticket, fare] = episodes.slice(4);
assert.equal(episodes.length, 6);
assert.equal(ticket.termId, 'psy-loss-aversion');
assert.equal(ticket.termId, fare.termId);
const report = { passed: false, errors: [], saved: {}, resumed: {}, images: [] };
const server = await serve(site);
const browser = await launch();
const page = await browser.newPage({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
page.setDefaultTimeout(10000);
page.on('pageerror', error => report.errors.push(error.message));
const btn = name => page.getByRole('button', { name, exact: true });
const tap = name => btn(name).tap();
const nav = name => page.getByRole('navigation', { name: '主导航' }).getByRole('button', { name }).tap();
const snapshot = () => page.evaluate(() => ({
  session: JSON.parse(localStorage.getItem('concept-radio-session-v3')),
  history: JSON.parse(localStorage.getItem('concept-radio-history-v2') || '[]'),
  src: window.audioNow?.currentSrc, current: window.audioNow?.currentTime,
  playing: window.players.filter(a => !a.paused).length,
}));
async function listen(ep, seconds) {
  await page.waitForFunction(({ url, seconds }) => {
    const a = window.audioNow;
    return a && a.currentSrc.endsWith(url) && !a.paused && a.currentTime >= seconds;
  }, { url: ep.audioUrl, seconds });
}
async function checkCut(ep, pattern) {
  const s = await snapshot();
  assert(s.src.endsWith(ep.audioUrl));
  assert.equal(s.session.episodeId, ep.episodeId);
  assert.equal(s.session.currentTermId, ep.termId);
  assert.equal(s.playing, 0);
  assert.equal(s.session.cursorIndex, episodes.indexOf(ep));
  report.saved[ep.episodeId] = s.current;
  await tap('展开全文');
  const sentences = page.locator('.listen-sentence');
  await sentences.first().waitFor();
  assert.deepEqual(await sentences.allTextContents(), ep.cues.map(c => c.text));
  await page.locator('summary').filter({ hasText: '概念图解' }).tap();
  const figure = page.locator('.short-diagram');
  await figure.getByRole('img', { name: pattern }).waitFor();
  const png = await figure.screenshot({ path: join(root, ep.episodeId + '.png') });
  report.images.push(createHash('sha256').update(png).digest('hex'));
  await tap('收起全文');
}
try {
  await page.addInitScript(() => {
    window.players = [];
    window.Audio = new Proxy(window.Audio, {
      construct(target, args) {
        const a = new target(...args);
        window.players.push(a);
        a.addEventListener('play', () => { window.audioNow = a; });
        return a;
      },
    });
  });
  await page.goto(server.resolvedUrls.local[0]);
  await tap('开始播放');
  for (const [i, ep] of episodes.entries()) {
    if (i) await tap('下一篇');
    await listen(ep, ep === ticket ? 2 : ep === fare ? 5 : 0.25);
    if (ep === ticket) {
      await tap('收藏');
      await tap('暂停');
      await checkCut(ep, /五十元/);
      await tap('开始播放');
      await listen(ep, report.saved[ep.episodeId] + 0.2);
    }
  }
  await tap('暂停');
  await checkCut(fare, /三十元/);
  assert.notEqual(...report.images);
  const before = await snapshot();
  const siblings = before.history.filter(h => h.termId === ticket.termId);
  assert.deepEqual(siblings.map(h => h.episodeId).sort(), ['loss-aversion', 'sunk-cost']);
  for (const h of siblings) {
    assert(Math.abs(h.lastTimeSec - report.saved[h.episodeId]) < 1);
    report.saved[h.episodeId] = h.lastTimeSec;
  }
  await page.reload();
  await btn('开始播放').waitFor();
  assert.equal((await snapshot()).playing, 0);
  for (const ep of [ticket, fare]) {
    await nav('我的');
    const panel = page.getByRole('region', { name: /最近收听|收听历史/ });
    const expand = panel.getByRole('button', { name: '查看列表' });
    if (await expand.isVisible()) await expand.tap();
    await panel.getByRole('button', { name: '续听「' + ep.title + '」', exact: true }).tap();
    await listen(ep, 0.1);
    const current = await snapshot();
    report.resumed[ep.episodeId] = current.current;
    assert.equal(current.playing, 1);
    assert(Math.abs(current.current - report.saved[ep.episodeId]) < 1, ep.episodeId);
    await tap('暂停');
  }
  await nav('探索');
  const search = page.getByRole('searchbox');
  for (const ep of [ticket, fare]) {
    await search.fill(ep.title);
    const results = page.getByRole('region', { name: '搜索结果' });
    await results.getByRole('button', { name: '播放这条：' + ep.title, exact: true }).waitFor();
    const other = ep === ticket ? fare : ticket;
    assert.equal(await results.getByRole('button', { name: '播放这条：' + other.title, exact: true }).count(), 0);
    await results.locator('.term-row-card-main').filter({ hasText: '损失厌恶与沉没成本' }).first().tap();
    const detail = page.getByRole('dialog');
    for (const item of [ticket, fare]) await detail.getByText('节目 · ' + item.title).waitFor();
    await btn('已收藏').waitFor();
    await btn('关闭概念详情').tap();
  }
  assert.deepEqual(report.errors, []);
  report.passed = true;
} catch (e) {
  console.error((await page.locator('body').innerText()).slice(0, 520));
  throw e;
} finally {
  console.log(report);
  writeFileSync(join(root, 'siblings.json'), JSON.stringify(report, null, 2));
  await browser.close();
  await server.close();
}
