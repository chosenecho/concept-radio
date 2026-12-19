// The form itself stays offline. Use a disposable browser profile and invented data only.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { launch } from '../series/browser.mjs';

const file = process.argv[2];
const browser = await launch();
const report = { synthetic: true, profiles: [], external: [], errors: [], passed: false };
const base = dirname(file);
const origin = pathToFileURL(file).href;
const text = (p, id) => p.locator('#' + id).innerText();
const field = (p, key) => p.locator('#field-' + key);
async function open(width = 390) {
  const p = await browser.newPage({ viewport: { width, height: 844 } });
  p.setDefaultTimeout(5000);
  p.on('pageerror', e => report.errors.push(e.message));
  p.on('request', req => { if (req.url() !== origin) report.external.push(req.url()); });
  await p.goto(origin);
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  return p;
}
async function choose(p, client, cohort) {
  await p.selectOption('#cohort', cohort);
  await p.selectOption('#client', client);
  await p.click('#start');
  assert.equal(await p.locator('#answers input').count(), 0);
  assert(await p.locator('#save').isDisabled());
}
async function load(p, data, message) {
  await p.setInputFiles('#load', { name: 'synthetic.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(data)) });
  await p.waitForFunction(expected => document.querySelector('#notice').innerText.includes(expected), message);
}
async function save(p) {
  const download = p.waitForEvent('download');
  await p.click('#save');
  const path = await (await download).path();
  return JSON.parse(readFileSync(path));
}
try {
  const p = await open();
  await choose(p, 'blob', 'circle');
  assert.equal(await p.locator('#tabs button').count(), 6);
  await p.check('#agreed');
  assert.equal(await field(p, 'story').locator('option').count(), 38);
  await p.screenshot({ path: join(base, 'empty.png'), fullPage: true });
  for (const [key, value] of Object.entries({ scene: 'rest', solo: 'y', third: 'y', advance: 'y', continuous: 'y',
    story: 'survivorship-bias', blind: 'y', retell: 'y', example: 'y', again: 'y' })) await field(p, key).selectOption(value);
  const raw = '仅供测试 </textarea><strong>应为纯文本</strong>';
  for (const [key, value] of Object.entries({ start: '4.9', longest: '1200', exit: '模拟自然结束',
    quote: raw, exampleText: '模拟换场景', issue: '5-4、０５－０４', detail: '模拟错误' })) await field(p, key).fill(value);
  assert.match(await text(p, 'rubric'), /有屏/);
  assert.match(await text(p, 'scores'), /无屏解释原因\s*0 \/ 6/);
  await field(p, 'story').selectOption('opportunity-cost');
  assert.match(await text(p, 'scores'), /无屏解释原因\s*1 \/ 6/);
  assert.match(await text(p, 'counts'), /主动回访 0 人/);
  assert.match(await text(p, 'counts'), /连续二十分钟 1 人/);
  await field(p, 'issue').fill('05-99');
  assert(await p.locator('#save').isDisabled());
  await field(p, 'issue').fill('5-4、０５－０４');
  assert.equal(await text(p, 'errors'), '');
  const first = await save(p);
  const restored = await open(1024);
  await load(restored, first, '已载入同版记录');
  assert.equal(await field(restored, 'quote').inputValue(), raw);
  assert.deepEqual(await save(restored), first);
  const bad = structuredClone(first);
  bad.build.order = 'other';
  await load(restored, bad, '不能混用');
  await load(restored, { ...first, cohort: 'independent' }, '类型或入口不同');
  await load(restored, { ...first, client: 'android' }, '类型或入口不同');
  await restored.locator('#tabs button').nth(1).click();
  await restored.check('#agreed');
  await field(restored, 'issue').fill('05-04');
  assert.match(await text(restored, 'errors'), /05-04\s+2 人\s+沉没成本/);
  await load(restored, first, '先导出');
  await restored.locator('summary').last().click();
  await restored.selectOption('#lookup', 'goodharts-law');
  assert.equal(await restored.locator('#lines li').count(), 10);
  assert.equal(await restored.locator('#lines li').nth(7).innerText(), '有位顾客请店员帮忙找三本书。');
  restored.once('dialog', d => d.accept());
  await restored.uncheck('#agreed');
  const after = await save(restored);
  assert(!after.people[1].agreed && !after.people[1].issue);
  assert.equal(await text(restored, 'errors'), '');
  const owner = await open(360);
  await choose(owner, 'android', 'owner');
  await owner.check('#agreed');
  assert.equal(await owner.locator('#tabs button').count(), 1);
  assert.match(await text(owner, 'status'), /单独记录/);
  assert.equal(await owner.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await owner.screenshot({ path: join(base, 'owner.png'), fullPage: true });
  report.profiles.push('circle-blob', 'owner-android');
  report.build = first.build;
  for (const page of [owner, p, restored]) {
    assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0);
  }
  assert.deepEqual(report.external, []);
  assert.deepEqual(report.errors, []);
  report.passed = true;
  console.log('OK: synthetic only, 36 stories, bound export/import, no external request or web storage');
} finally {
  await browser.close();
  writeFileSync(join(base, 'check.json'), JSON.stringify(report, null, 2) + '\n');
}
