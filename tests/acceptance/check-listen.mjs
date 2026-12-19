import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { launch } from '../../tools/series/browser.mjs';

const folder = process.argv[2];
const path = join(folder, 'index.html');
const hashes = JSON.parse(readFileSync(join(folder, 'hashes.json')));
assert.equal(createHash('sha256').update(readFileSync(path)).digest('hex'), hashes.html);
const browser = await launch();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  page.setDefaultTimeout(8000);
  const issues = [];
  page.on('pageerror', e => issues.push(e.message));
  page.on('request', r => { if (/^https?:/.test(r.url())) issues.push('Network request'); });
  await page.context().setOffline(true);
  await page.goto(pathToFileURL(path).href);
  const player = page.locator('audio');
  const loaded = async () => page.waitForFunction(() => document.querySelector('audio').readyState >= 1);
  const choose = async (kind, id) => {
    const button = page.locator('[data-' + kind + '="' + id + '"]');
    if (await button.getAttribute('aria-pressed') === 'true') return;
    await button.tap();
    await loaded();
    assert(await player.evaluate(a => a.paused && !a.error));
  };
  await loaded();
  for (const [topic, variant] of [['bookstore', 'B'], ['bookstore', 'A'], ['bakery', 'A'], ['bakery', 'B']]) {
    await choose('topic', topic);
    await choose('mode', variant);
    assert(await player.evaluate(a => a.paused && !a.error));
    const sha = await player.evaluate(async a => {
      const bytes = Uint8Array.from(atob(a.src.split(',')[1]), ch => ch.charCodeAt(0));
      const hash = await crypto.subtle.digest('SHA-256', bytes);
      return Array.from(new Uint8Array(hash), v => v.toString(16).padStart(2, '0')).join('');
    });
    assert.equal(sha, hashes[topic + '/' + variant]);
    const sheet = JSON.parse(readFileSync(join('.vitest/p0-story', topic, variant + '.json')));
    assert(Math.abs(await player.evaluate(a => a.duration) - sheet.duration) < .25);
    assert.equal(await page.locator('[aria-pressed=true]').count(), 2);
    if (variant === 'B') await page.screenshot({ path: join(folder, topic + '.png'), fullPage: true });
    await player.evaluate(a => a.play());
    await page.waitForFunction(() => document.querySelector('audio').currentTime > 1.3);
  }
  await choose('topic', 'bookstore');
  await page.waitForFunction(() => document.querySelector('audio').currentTime >= 1.3);
  for (const [width, height] of [[320, 568], [844, 390], [1280, 800]]) {
    await page.setViewportSize({ width, height });
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  assert.deepEqual(issues, []);
  console.log('PASS four private recordings, offline playback, switch pauses, position restored, no overflow');
} finally {
  await browser.close();
}
