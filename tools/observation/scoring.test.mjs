import { test } from 'vitest';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { assess, channel, emptySheet, positions, validate } from './scoring.mjs';

const rubric = JSON.parse(readFileSync(new URL('rubric.json', import.meta.url)));
const program = { duration: 1356036, stamp: { schema: 1, apk: 'fake', order: 'fixture' },
  tracks: Object.keys(rubric).map(id => ({ id, lines: Array.from({ length: 8 }, (_, i) => '示例' + i) })) };
const create = (client = 'android', cohort = 'circle') => emptySheet(program, client, cohort);
function filled(client, cohort) {
  const form = create(client, cohort);
  for (const p of form.people) Object.assign(p, {
    agreed: true, scene: 'rest', solo: 'y', start: '5', third: 'y', advance: 'y',
    continuous: 'y', longest: '1200', exit: '测试', story: program.tracks[1].id, blind: 'y',
    quote: '仅为模拟', retell: 'y', example: 'y', exampleText: '仅为模拟', again: 'y',
  });
  return form;
}
const results = f => assess(f, program);
const numbers = f => results(f).metrics.map(m => m[2]);

test('a small group or the owner can never qualify a six-person cohort', () => {
  assert.equal(results(create()).filled, 0);
  const f = filled();
  assert.equal(results(f).verdict, '本组五项达到观察门槛');
  f.people[5].scene = '';
  assert.equal(results(f).verdict, '观察未齐，暂不判定');
  assert.match(results(filled('android', 'owner')).verdict, /单独记录/);
});

test('the first reading is not audio-only on any Web entry', () => {
  for (const client of ['single', 'blob', 'merged', 'android']) {
    const f = filled(client, 'independent');
    const p = f.people[0];
    p.story = program.tracks[0].id;
    assert.equal(channel(p, f, program), client === 'android' ? '无屏' : '有屏');
    assert.equal(results(f).audio, client === 'android' ? 6 : 5);
    p.blind = 'u';
    assert.equal(results(f).audio, 5);
    p.story = 'none'; p.retell = p.example = 'n';
    assert.deepEqual(numbers(f), [6, 5, 5, 6, 6]);
  }
});

test('5-second and 1200-second cutoffs, opt-in and repeat visits are independent', () => {
  const f = filled();
  const [a, b, c] = f.people;
  a.start = '5.001'; b.start = '0'; c.start = '';
  a.longest = '1199.999'; b.continuous = 'n';
  a.third = 'n'; b.advance = 'u';
  a.back = 'back'; b.back = 'invited'; b.evidence = '模拟'; c.back = 'no'; c.evidence = '模拟';
  assert.deepEqual(numbers(f), [4, 6, 6, 4, 6]);
  assert.equal(results(f).full, 4);
  assert.equal(results(f).returned, 0);
  assert.equal(results(f).returnObserved, 2);
  a.evidence = '另一次自主操作的模拟观察';
  assert.equal(results(f).returned, 1);
  a.quote = ''; b.exampleText = '  ';
  assert.deepEqual(numbers(f), [4, 5, 5, 4, 6]);
  assert.equal(results(f).filled, 3);
});

test('normalise position codes and require two different slots', () => {
  const f = filled();
  assert.deepEqual(positions('５－４,05-04； 36–8', program), ['05-04', '36-08']);
  f.people[0].issue = '5-4、05-04';
  assert.deepEqual(results(f).repeated, []);
  f.people[1].issue = '０５－４';
  assert.deepEqual(results(f).repeated, [['05-04', 2]]);
  assert.match(results(f).verdict, /返工/);
  for (const issue of ['00-1', '37-1', '1-9', 'hey', '5-', '0-0', ',,']) {
    assert.throws(() => positions(issue, program));
  }
});

test('reject context drift, unconsented data, duplicate ids and hostile partial imports', () => {
  for (const change of [
    f => f.people.pop(), f => f.people.push(f.people[0]), f => { f.people[1].slot = '01'; },
    f => { f.people[0].agreed = false; }, f => { f.build.apk = 'other'; },
    f => { f.cohort = '__proto__'; }, f => { f.client = 'external'; },
    f => { f.people[0].client = 'mixed'; }, f => { f.people[0].start = '-1'; },
    f => { f.people[0].start = '1e0'; }, f => { f.people[0].longest = '1360'; },
    f => { f.people[0].quote = 'X'.repeat(801); }, f => { f.people[0].scene = ['rest']; },
    f => { f.people[0].story = 'none'; }, f => { f.people[0].example = 'false'; },
  ]) {
    const f = structuredClone(filled());
    change(f);
    assert.throws(() => validate(f, program));
  }
});
