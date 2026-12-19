// Usage: node tests/integration/reading.mjs <current site> [previous site]
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve, join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { createServer } from 'vite';
import { launch, serve } from './browser.mjs';

function payload(site) {
  const html = readFileSync(join(site, 'index.html'), 'utf8');
  const paths = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/g)].map(m => m[1]);
  assert(paths.length);
  const files = paths.map(p => readFileSync(join(site, p)));
  return { paths, raw: files.reduce((sum, file) => sum + file.length, 0),
    gzip: files.reduce((sum, file) => sum + gzipSync(file, { level: 9 }).length, 0) };
}

const site = resolve(process.argv[2]);
const assets = join(site, 'assets');
const loader = await createServer({ configFile: false, appType: 'custom', logLevel: 'silent',
  optimizeDeps: { noDiscovery: true, entries: [] }, server: { middlewareMode: true, hmr: false, watch: null } });
const terms = await loader.ssrLoadModule('/src/data/terms.ts').then(m => m.allTerms).finally(() => loader.close());
const files = readdirSync(assets).filter(p => /^reading-.*\.json$/.test(p));
const groups = new Map();
for (const file of files) {
  const content = readFileSync(join(assets, file));
  const digest = createHash('sha256').update(content).digest('hex').slice(0, 16);
  assert(file.endsWith('.' + digest + '.json'));
  groups.set(file.split('.')[0].slice(8), JSON.parse(content));
}
assert.equal(groups.size, new Set(terms.map(t => t.discipline)).size);
assert.equal([...groups.values()].reduce((sum, group) => sum + Object.keys(group).length, 0), terms.length);
for (const { id, discipline, deconstruct, formula, pitfall, realWorld, crossLinks } of terms) {
  assert.deepEqual(groups.get(discipline)[id], JSON.parse(JSON.stringify({
    deconstruct, formula, pitfall, realWorld, crossLinks,
  })));
}
const report = { terms: terms.length, groups: groups.size, current: payload(site),
  baseline: process.argv[3] && payload(resolve(process.argv[3])), requests: [], errors: [] };
const server = await serve(site);
const browser = await launch();
try {
  const page = await browser.newPage({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });
  page.setDefaultTimeout(7500);
  page.on('pageerror', e => report.errors.push(e.message));
  page.on('request', req => report.requests.push(new URL(req.url()).pathname));
  await page.addInitScript(() => {
    window.Audio = new Proxy(window.Audio, {
      construct(target, args) {
        const a = new target(...args);
        a.addEventListener('play', () => { window.playing = a; });
        return a;
      },
    });
  });
  const button = name => page.getByRole('button', { name, exact: true });
  await page.route('**/assets/ExploreScreen-*.js', route => route.fulfill({ status: 503 }), { times: 1 });
  await page.route('**/assets/reading-economics.*.json', route => route.fulfill({ status: 503 }), { times: 1 });
  await page.goto(server.resolvedUrls.local[0]);
  await button('开始播放').tap();
  await page.waitForFunction(() => window.playing?.currentTime > 0.2);
  report.startup = [...report.requests];
  assert(!report.startup.some(path => /reading-|ExploreScreen|ProfileScreen|PlaylistEditorModal/.test(path)));
  const start = await page.evaluate(() => [window.playing.currentSrc, window.playing.currentTime]);
  await page.getByRole('navigation', { name: '主导航' }).getByRole('button', { name: '探索' }).tap();
  await button('重试').tap();
  const input = page.getByRole('searchbox', { name: '搜索概念' });
  await input.fill('机会成本');
  const match = page.getByRole('region', { name: '搜索结果' }).getByText('稀缺与机会成本', { exact: true });
  await match.tap();
  const detail = page.getByRole('dialog');
  await detail.getByText('三段完整讲解').waitFor();
  await button('重新加载补充说明').tap();
  const notes = groups.get('economics')['econ-opportunity-cost'];
  await detail.getByText(notes.deconstruct[0], { exact: true }).waitFor();
  await button('关闭概念详情').tap();
  await match.tap();
  await detail.getByText(notes.deconstruct[0], { exact: true }).waitFor();
  assert.equal(report.requests.filter(p => p.includes('reading-economics.')).length, 2);
  await button('关闭概念详情').tap();
  await page.getByRole('navigation', { name: '主导航' }).getByRole('button', { name: '收听' }).tap();
  await button('展开全文').tap();
  const end = await page.evaluate(() => [window.playing.currentSrc, window.playing.currentTime, window.playing.paused]);
  assert.equal(start[0], end[0]);
  assert(start[1] < end[1] && !end[2]);
  assert.deepEqual(report.errors, []);
  report.passed = true;
} finally {
  console.log(JSON.stringify(report, null, 2));
  await browser.close();
  await server.close();
}
