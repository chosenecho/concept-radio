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
  writeFileSync(join(dir, 'illustration/scene.mjs'), 'export const beats=[]');
  writeFileSync(
    join(dir, 'illustration/cover.png'),
    Buffer.from('89504e470d0a1a0a', 'hex'),
  );
  expect(inventory(root, true).entries).toHaveLength(0);
  meta({ script });
  const pending = inventory(root, true);
  expect(pending.entries).toHaveLength(1);
  expect(pending.topics).toHaveLength(2);
  expect(inventory(root).entries).toHaveLength(0);
  meta({ script, final: pending.rows[0].finalHash });
  expect(moduleSource(inventory(root))).toContain('illustration/scene.mjs');
  writeFileSync(join(dir, 'illustration/scene.mjs'), 'export const beats=[];');
  expect(inventory(root).entries).toHaveLength(0);
  writeFileSync(join(dir, 'script.txt'), 'C');
  expect(inventory(root, true).rows[0]).toMatchObject({
    writing: '待审',
    audio: '未齐',
  });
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
