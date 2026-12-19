import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

// These tests drive the actual HTMLMediaElement. System controls are simulated at
// the handler seam. They are not a substitute for Bluetooth/OS validation.
export async function verifyRecovery(browser, url, path, manifest) {
  const result = { browser: browser.version(), build: manifest.build, cases: [], errors: [] };
  const [first, second] = manifest.tracks;
  for (const mode of ['interruption', 'offline', 'missing', 'boundary']) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const item = { mode, passed: false };
    result.cases.push(item);
    page.setDefaultTimeout(6000);
    page.on('pageerror', e => result.errors.push(e.message));
    const tap = name => page.getByRole('button', { name, exact: true }).tap();
    const playing = (track, time = 0.35) => page.waitForFunction(({ url, time }) => {
      const a = window.m0Audio;
      return a?.currentSrc.endsWith(url) && !a.paused && !a.seeking && a.readyState >= 3 && a.currentTime > time;
    }, { url: track.url, time });
    try {
      await page.addInitScript(() => {
        Object.defineProperty(window, 'speechSynthesis', { value: undefined });
        window.m0Handlers = {};
        const session = navigator.mediaSession;
        if (session) {
          const original = session.setActionHandler.bind(session);
          session.setActionHandler = (key, fn) => {
            window.m0Handlers[key] = fn;
            original(key, fn);
          };
        }
      });
      await page.goto(url);
      if (mode === 'interruption') {
        await tap('开始播放');
        await playing(first, 1);
        item.before = await page.evaluate(() => {
          window.m0Audio.pause();
          return window.m0Audio.currentTime;
        });
        await page.waitForTimeout(1200);
        item.after = await page.evaluate(() => window.m0Audio.currentTime);
        assert(Math.abs(item.after - item.before) < 0.1);
        await page.evaluate(() => window.m0Handlers.play());
        await playing(first, item.before + 0.4);
        await page.evaluate(() => window.m0Handlers.nexttrack());
        await playing(second);
        await page.evaluate(() => window.m0Handlers.pause());
        assert(await page.evaluate(() => window.m0Audio.paused));
      } else if (mode === 'boundary') {
        // Block prefetch too. Confirm retry starts the intended second track.
        await page.route('**' + second.url, route => route.abort('internetdisconnected'));
        await tap('开始播放');
        await playing(first);
        await page.evaluate(() => { window.m0Audio.currentTime = window.m0Audio.duration - 0.6; });
        await page.locator('.listen-alert-banner').waitFor();
        await page.waitForTimeout(1100);
        const ended = await page.evaluate(() => window.m0Report().events.filter(e => e.type === 'ended')
          .map(e => new URL(e.src).pathname));
        assert.deepEqual(ended, [first.url]);
        await page.unrouteAll();
        await tap('重试');
        await playing(second);
        assert.equal(await page.locator('.listen-alert-banner').count(), 0);
      } else {
        if (mode === 'offline') await page.context().setOffline(true);
        else await page.route('**' + first.url, r => r.fulfill({ status: 404, body: '' }));
        await tap('开始播放');
        await page.locator('.listen-alert-banner').waitFor();
        await page.waitForTimeout(1100);
        item.failure = await page.locator('.listen-alert-msg').textContent();
        assert.equal(await page.evaluate(() => window.m0Audio.currentTime), 0);
        assert(!await page.evaluate(() => window.m0Report().events.some(e => e.type === 'ended')));
        await page.context().setOffline(false);
        await page.unrouteAll();
        await tap('重试');
        await playing(first);
        const retryEvents = await page.evaluate(() => window.m0Report().events.map(e => e.type));
        assert(retryEvents.includes('playing'), 'Retry must actually start playing');
        assert(!retryEvents.includes('seeking'), 'Retry after failed start should include the recorded title');
        assert.equal(await page.locator('.listen-alert-banner').count(), 0);
      }
      item.passed = true;
    } catch (e) {
      item.error = e.message;
    } finally {
      item.events = await page.evaluate(() => window.m0Report?.().events.map(e => e.type));
      await page.close();
      writeFileSync(path, JSON.stringify(result, null, 2));
    }
  }
  // Restore a copy captured mid-play, before pagehide can save an extra snapshot.
  // Use independent browser contexts to avoid sharing cookies and media caches.
  const mobile = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
  const cold = result.coldStartsMs = [];
  const play = async (page, track) => {
    page.setDefaultTimeout(10000);
    page.on('pageerror', e => result.errors.push(e.message));
    await page.goto(url);
    await page.getByRole('button', { name: '开始播放', exact: true }).tap();
    await page.waitForFunction(url => {
      const a = window.m0Audio;
      const events = window.m0Report().events;
      const lastTap = events.findLastIndex(e => e.type === 'button');
      return a?.currentSrc.endsWith(url) && !a.paused && !a.seeking && a.currentTime > 0.1 &&
        events.slice(lastTap + 1).some(e => e.type === 'playing' && e.src.endsWith(url));
    }, track.url);
  };
  let snapshot;
  for (let i = 0; i < 10; i++) {
    const page = await browser.newPage(mobile);
    try {
      await play(page, first);
      cold.push(await page.evaluate(() => {
        const events = window.m0Report().events;
        return events.find(e => e.type === 'playing').at - events.find(e => e.type === 'button').at;
      }));
      if (i === 0) {
        await page.evaluate(() => { window.m0Audio.currentTime = window.m0Audio.duration - 0.6; });
        await page.waitForFunction(id => {
          const data = JSON.parse(localStorage.getItem('concept-radio-session-v3'));
          return data?.currentTermId === id && data.currentTimeSec > 2;
        }, second.id);
        snapshot = await page.context().storageState();
      }
    } finally { await page.close(); }
  }
  const stored = snapshot.origins.flatMap(o => o.localStorage).find(i => i.name === 'concept-radio-session-v3');
  const saved = JSON.parse(stored.value);
  assert.equal(saved.currentTermId, second.id);
  const restored = await browser.newPage({ ...mobile, storageState: snapshot });
  try {
    await play(restored, second);
    const after = await restored.evaluate(() => window.m0Report().events.findLast(e => e.type === 'playing').time);
    result.restore = { id: second.id, before: saved.currentTimeSec, after, delta: after - saved.currentTimeSec };
    assert(Math.abs(result.restore.delta) <= 5, 'Wrong position after reopening the saved session');
  } finally {
    await restored.close();
    writeFileSync(path, JSON.stringify(result, null, 2));
  }
  console.log(JSON.stringify(result, null, 2));
  assert.deepEqual(result.errors, []);
  assert(result.cases.every(t => t.passed), 'See recovery.json');
}
