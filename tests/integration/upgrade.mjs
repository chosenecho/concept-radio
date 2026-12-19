// Use two real internal releases with a single browser origin. Never seed or
// alter user storage. The earlier release must have the first four tracks.
import assert from 'node:assert/strict';
import { join, resolve } from 'node:path';
import { readFileSync, writeFileSync } from 'node:fs';
import { launch, serve } from './browser.mjs';

const [previous, current] = process.argv.slice(2).map(p => resolve(p));
const tracks = root => JSON.parse(readFileSync(join(root, 'input/catalog.json'), 'utf8')).episodes;
const four = tracks(previous);
const six = tracks(current);
assert.equal(four.length, 4);
assert.equal(six.length, 6);
assert.deepEqual(four, six.slice(0, four.length), 'Existing masters or metadata differ');
const old = await serve(join(previous, 'site'));
const next = await serve(join(current, 'site'));
const browser = await launch();
const report = { previous, current, errors: [], passed: false };
try {
  const page = await browser.newPage({ isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(12000);
  await page.addInitScript(() => {
    window.starts = [];
    window.Audio = new Proxy(window.Audio, {
      construct(target, args) {
        const a = new target(...args);
        a.addEventListener('play', () => {
          window.starts.push(a.currentSrc);
          window.current = a;
        });
        return a;
      },
    });
  });
  page.on('pageerror', e => report.errors.push(e.message));
  const button = name => page.getByRole('button', { name, exact: true });
  const state = () => page.evaluate(() => ({
    time: window.current?.currentTime, starts: window.starts, title: document.querySelector('.listen-heading h1')?.textContent,
    session: JSON.parse(localStorage.getItem('concept-radio-session-v3')),
    history: JSON.parse(localStorage.getItem('concept-radio-history-v2') || '[]'),
  }));
  const hear = (index, min = .3) => page.waitForFunction(({ audioUrl, min }) =>
    window.current?.currentSrc.endsWith(audioUrl) && !window.current.paused && window.current.currentTime >= min,
    { audioUrl: six[index].audioUrl, min });
  await page.goto(old.resolvedUrls.local[0]);
  await button('开始播放').tap();
  for (let index = 0; index < four.length; index++) {
    if (index) await button('下一篇').tap();
    await hear(index, index === 3 ? 2 : .3);
  }
  await button('暂停').tap();
  const prior = report.prior = await state();
  assert.equal(prior.session.episodeId, four.at(-1).episodeId);
  const upgrade = async () => {
    await page.route('**/*', async route => {
      const url = new URL(route.request().url());
      assert.equal(url.origin, new URL(old.resolvedUrls.local[0]).origin);
      await route.continue({ url: new URL(url.pathname + url.search, next.resolvedUrls.local[0]).href });
    });
    await page.reload();
    await button('开始播放').waitFor();
    assert.deepEqual((await state()).starts, []);
  };
  await upgrade();
  await button('开始播放').tap();
  await hear(3);
  await button('暂停').tap();
  const resumed = report.resumed = await state();
  assert.equal(resumed.session.contentVersion, prior.session.contentVersion);
  assert.equal(resumed.session.cursorIndex, 3);
  assert.deepEqual(resumed.session.queueTermIds, six.map(e => e.episodeId));
  assert(Math.abs(resumed.time - prior.time) < 1);
  await button('开始播放').tap();
  await hear(3);
  for (const index of [4, 5]) {
    await button('下一篇').tap();
    await hear(index, 1);
  }
  await button('暂停').tap();
  await page.unroute('**/*');
  await page.reload();
  await page.getByText('内容已更新，将从头播放', { exact: true }).waitFor();
  const reverted = report.reverted = await state();
  assert.deepEqual(reverted.starts, []);
  assert.equal(reverted.title, four[0].title);
  assert.equal(await page.locator('#track-scrubber').inputValue(), '0');
  await button('开始播放').tap();
  await hear(0);
  await button('暂停').tap();
  await upgrade();
  const restored = report.restored = await state();
  for (const ep of six.slice(-2)) {
    const rows = restored.history.filter(h => h.termId === ep.termId && h.episodeId === ep.episodeId);
    assert.equal(rows.length, 1);
    assert(rows[0].lastTimeSec > 0);
  }
  assert.deepEqual(report.errors, []);
  report.passed = true;
  console.log('PASS four → six → four → six', prior.time, resumed.time);
} finally {
  writeFileSync(join(current, 'upgrade.json'), JSON.stringify(report, null, 2));
  await browser.close();
  await Promise.all([old.close(), next.close()]);
}
