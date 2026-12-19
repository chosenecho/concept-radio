// Verify the original concept's three phases independently of the two episode illustrations.
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { createServer, preview } from 'vite';
import { launch } from './browser.mjs';

const dir = resolve('.verification/canvas-proof/loss6');
mkdirSync(dir, { recursive: true });
const built = process.argv[2];
const vite = built ? await preview({ configFile: false, build: { outDir: resolve(built) },
  preview: { host: '127.0.0.1', port: 5216, strictPort: true, open: false } }) : await createServer({
  server: { port: 5216, host: '127.0.0.1', strictPort: true, open: false },
  optimizeDeps: { noDiscovery: false }, logLevel: 'error',
});
let browser;
try {
  if (!built) await vite.listen();
  const url = vite.resolvedUrls.local[0];
  // The server needs its event loop while the doctor requests the app.
  const { execFile } = await import('node:child_process');
  const doctor = await new Promise((accept, reject) => {
    execFile(process.execPath, ['.agents/skills/verify-concept-canvas/scripts/canvas-doctor.mjs', '--url', url],
      { windowsHide: true }, (err, stdout) => {
        writeFileSync(join(dir, 'doctor.json'), stdout);
        if (err) return reject(err);
        accept(JSON.parse(stdout));
      });
  });
  assert(doctor.ok);
  browser = await launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const button = name => page.getByRole('button', { name, exact: true });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(30000);
  page.setDefaultNavigationTimeout(90000);
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await button('探索').tap();
    await page.getByRole('searchbox').fill('沉没成本');
    await page.locator('.term-row-card-main').filter({ hasText: '损失厌恶与沉没成本' }).first().tap();
    const detail = page.getByRole('dialog');
    await detail.getByRole('button', { name: /^(系统朗读|朗读原条目)$/ }).tap();
    await button('展开全文').tap();
    await page.locator('summary').filter({ hasText: '概念图解' }).tap();
    const canvas = page.locator('.diagram-stage canvas');
    await canvas.waitFor();
    const names = ['core', 'flow', 'system'];
    const lines = ['平时三十元', '再看一张', '电影还剩'];
    const metrics = [];
    for (const [index, line] of lines.entries()) {
      await page.locator('.listen-sentence').filter({ hasText: line }).first().tap();
      await canvas.scrollIntoViewIfNeeded();
      await page.waitForTimeout(450);
      const sample = await canvas.evaluate(async (c) => {
        const snapshot = () => c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
        const first = snapshot();
        const diff = other => {
          let count = 0;
          for (let i = 0; i < first.length; i += 4) {
            if (Math.abs(first[i] - other[i]) + Math.abs(first[i+1] - other[i+1]) +
                Math.abs(first[i+2] - other[i+2]) + Math.abs(first[i+3] - other[i+3]) > 3) count++;
          }
          return count;
        };
        await new Promise(done => setTimeout(done, 400));
        const result = { width: c.width, height: c.height, painted: first.filter((v,i) => i % 4 === 3 && v).length,
          motion: diff(snapshot()), change: window.previousPixels && diff(window.previousPixels) };
        window.previousPixels = first;
        return result;
      });
      console.log(index, sample);
      metrics.push(sample);
      await canvas.screenshot({ path: join(dir, 'phase-' + index + '-' + names[index] + '.png') });
    }
    writeFileSync(join(dir, 'metrics.json'), JSON.stringify({ metrics, errors }, null, 2));
    assert.deepEqual(errors, []);
    assert(metrics.every(m => m.painted > 100 && m.motion > 0));
    assert(metrics.slice(1).every(m => m.change > 500));
  } catch (e) {
    console.error((await page.locator('body').innerText({ timeout: 1500 }).catch(() => '')).slice(0, 430), errors);
    throw e;
  }
} finally {
  await browser?.close();
  await vite.close();
}
