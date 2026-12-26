import { expect, it, onTestFinished } from 'vitest';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { inventory, moduleSource } from '../tools/content.mjs';

function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'radio-'));
  onTestFinished(() => rmSync(root, { recursive: true, force: true }));
  const dir = join(root, 'concepts', 'CR-0001-X');
  mkdirSync(join(root, 'topics'));
  for (const d of ['audio', 'illustration'])
    mkdirSync(join(dir, d), { recursive: true });
  const meta = (review = {}) =>
    writeFileSync(
      join(dir, 'concept.json'),
      JSON.stringify({ id: 'CR-0001', title: 'X', review }),
    );
  meta();
  const topic = (id: string, concepts = ['CR-0001']) =>
    writeFileSync(
      join(root, 'topics', id + '-T.json'),
      JSON.stringify({ id, title: 'T', category: 'C', concepts }),
    );
  topic('TP-001');
  return { dir, root, meta, topic };
}
it('rejects missing and repeated references', () => {
  const { root, topic } = fixture();
  expect(inventory(root).entries).toHaveLength(0);
  topic('TP-001', ['CR-0002']);
  expect(() => inventory(root)).toThrow('不存在');
  topic('TP-001', ['CR-0001', 'CR-0001']);
  expect(() => inventory(root)).toThrow('重复');
});
it('shares assets across topics, separates review, invalidates stale deliveries', () => {
  const { dir, root, meta, topic } = fixture();
  topic('TP-002');
  const digest = (s: string) => createHash('sha256').update(s).digest('hex');
  writeFileSync(join(dir, 'script.txt'), 'A\r\nB\r\n');
  const script = digest('A\nB');
  for (const [gender, voice] of [
    ['male', 'Ryan'],
    ['female', 'Serena'],
  ]) {
    const path = join(dir, 'audio', gender);
    writeFileSync(path + '.mp3', voice);
    writeFileSync(
      path + '.json',
      JSON.stringify({
        voice,
        scriptSha256: script,
        sha256: digest(voice),
        lengths: [1, 1],
        ends: [[1, 2]],
      }),
    );
  }
  writeFileSync(
    join(dir, 'illustration/cover.png'),
    Buffer.from('89504e470d0a1a0a', 'hex'),
  );
  expect(inventory(root, true).entries).toHaveLength(0);
  meta({ script });
  const alt = join(dir, 'illustration/alt.txt');
  expect(inventory(root, true).entries).toHaveLength(0);
  writeFileSync(alt, '  ');
  expect(inventory(root, true).rows[0].issues).toContain('缺少图解替代文字');
  writeFileSync(alt, '示例图');
  const pending = inventory(root, true);
  expect(pending.entries).toHaveLength(1);
  expect(pending.topics).toHaveLength(2);
  expect(inventory(root).entries).toHaveLength(0);
  meta({ script, final: pending.rows[0].finalHash });
  const source = moduleSource(inventory(root));
  expect(source).toContain('illustration/cover.png');
  expect(source).toContain('示例图');
  expect(source).not.toContain('import(');
  const dark = join(dir, 'illustration/cover-dark.png');
  writeFileSync(dark, 'broken');
  expect(inventory(root, true).entries).toHaveLength(0);
  writeFileSync(dark, Buffer.from('89504e470d0a1a0a02', 'hex'));
  expect(inventory(root).entries).toHaveLength(0);
  expect(moduleSource(inventory(root, true))).toContain('illustration/cover-dark.png');
  rmSync(dark);
  writeFileSync(alt, '改图意');
  expect(inventory(root).entries).toHaveLength(0);
  writeFileSync(alt, '示例图');
  expect(inventory(root).entries).toHaveLength(1);
  writeFileSync(join(dir, 'illustration/cover.png'), Buffer.from('89504e470d0a1a0a01', 'hex'));
  expect(inventory(root).entries).toHaveLength(0);
  writeFileSync(join(dir, 'script.txt'), 'C');
  expect(inventory(root, true).rows[0]).toMatchObject({
    writing: '待审',
    audio: '未齐',
  });
});

it('publishes only the approved text and paired illustrations without creating audio entries', () => {
  const { dir, root, meta } = fixture();
  const alt = join(dir, 'illustration/alt.txt');
  const script = join(dir, 'script.txt');
  writeFileSync(script, '文稿');
  writeFileSync(alt, '示意图');
  for (const file of ['cover', 'cover-dark'])
    writeFileSync(join(dir, 'illustration', file + '.png'), Buffer.from('89504e470d0a1a0a01', 'hex'));
  const before = inventory(root);
  expect(before.articles).toHaveLength(0);
  meta({ reading: before.rows[0].readingHash });
  const live = inventory(root);
  expect(live.articles).toHaveLength(1);
  expect(live.readingTopics[0].entries).toEqual(['CR-0001']);
  expect(live.entries).toHaveLength(0);
  expect(moduleSource(live)).not.toContain('文稿');
  writeFileSync(script, '新稿');
  expect(inventory(root).articles).toHaveLength(0);
  writeFileSync(script, '文稿');
  writeFileSync(alt, '新图意');
  expect(inventory(root).articles).toHaveLength(0);
  writeFileSync(alt, '示意图');
  rmSync(join(dir, 'illustration/cover-dark.png'));
  expect(inventory(root).articles).toHaveLength(0);
});

it('rejects reused IDs even when the directory names differ', () => {
  const { root } = fixture();
  const dir = join(root, 'concepts', 'CR-0001-Y');
  mkdirSync(dir);
  writeFileSync(
    join(dir, 'concept.json'),
    JSON.stringify({ id: 'CR-0001', title: 'Y' }),
  );
  expect(() => inventory(root)).toThrow('重复编号');
});
