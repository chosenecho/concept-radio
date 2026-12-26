import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join, resolve } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';

let cwd: string;
const path = (name: string) => join(cwd, name);
const write = (name: string, data: string) => writeFileSync(path(name), data);
const read = (name: string) => readFileSync(path(name), 'utf8').trim();
const sha = (data: string) => createHash('sha256').update(data).digest('hex');
const baseline = '.local/releases/current';

function release(args: string, status = 0) {
  const result = spawnSync(
    process.execPath,
    [resolve('tools/release.mjs'), ...args.split(' ')],
    { cwd, encoding: 'utf8' },
  );
  const output = result.stdout + result.stderr;
  expect(result.status, output).toBe(status);
  return output;
}

// Run the stub build in its own ignored folder. Git only reads the parent repo.
beforeEach(() => {
  mkdirSync('.local', { recursive: true });
  cwd = mkdtempSync(resolve('.local/release-test-'));
  write(
    'package.json',
    JSON.stringify({ scripts: { build: 'node build.cjs' } }),
  );
  write(
    'build.cjs',
    "require('node:fs').cpSync('fixture', process.argv[3], {recursive:true})",
  );
  mkdirSync(path('fixture/assets'), { recursive: true });
  write('fixture/index.html', '<script src="/assets/app.js"></script>');
  write('fixture/assets/app.js', 'app');
  mkdirSync(path('dist'));
  write('dist/old.txt', 'previous');
});

afterEach(() => {
  if (cwd) rmSync(cwd, { recursive: true, force: true });
});

function candidate(ids: string[], ryan = 'ryan') {
  write('fixture/assets/' + ryan + '.mp3', ryan);
  write('fixture/assets/serena.mp3', 'serena');
  write('fixture/assets/cover.png', 'image');
  write('fixture/assets/cover-dark.png', 'dark');
  write(
    'fixture/catalog.json',
    JSON.stringify({
      topics: ids.map((id, index) => ({
        id: 'TP-00' + (index + 1),
        entries: [id],
      })),
      entries: ids.map((id) => ({
        id,
        title: id,
        revision: sha(id + ryan),
        coverSha256: sha('image'),
        darkCoverSha256: sha('dark'),
        audio: { Ryan: sha(ryan), Serena: sha('serena') },
      })),
    }),
  );
}

it('requires explicit confirmation of an empty build and every lost ID', () => {
  candidate(['CR-0001', 'CR-0002']);
  release('archive v1');
  candidate(['CR-0001'], 'new');
  const diff = release('check', 1);
  expect(diff).toContain('CR-0002,TP-002');
  expect(diff).toMatch(/"voices":\s*\[\s*"Ryan"\s*\]/);
  release('archive v2 --allow-remove=TP-002', 1);
  expect(read(baseline)).toBe('v1');
  release('check --allow-remove=TP-002,CR-0002');
  candidate([]);
  expect(release('check', 1)).toContain('--allow-empty');
  release('check --allow-empty', 1);
  release('check --allow-empty --allow-remove=CR-0001,CR-0002,TP-001,TP-002');
  expect(JSON.parse(read('dist/release.json')).version).toBe('v1');
}, 30000);

it('restores a verified version without rebuilding and refuses a changed archive', () => {
  candidate(['CR-0001']);
  release('check');
  expect(read('dist/old.txt')).toBe('previous');
  const archive = release('archive v1');
  const backup = archive.match(/原 dist 保留在 (.+)/)?.[1];
  expect(read(backup + '/old.txt')).toBe('previous');
  const first = read('dist/catalog.json');
  expect(JSON.parse(read('dist/release.json')).catalogSha256).toBe(sha(first));
  candidate(['CR-0001'], 'new');
  release('archive v1', 1);
  release('archive v2');
  expect(read('dist/catalog.json')).not.toBe(first);
  write('build.cjs', 'process.exit(1)');
  release('archive v3', 1);
  expect(read(baseline)).toBe('v2');
  release('verify v1');
  release('rollback v1');
  expect(read('dist/catalog.json')).toBe(first);
  expect(read(baseline)).toBe('v1');
  write('.local/releases/v2/dist/assets/new.mp3', 'broken');
  expect(release('rollback v2', 1)).toContain('归档文件校验失败');
  expect(read(baseline)).toBe('v1');
  expect(read('dist/catalog.json')).toBe(first);
  release('rollback ../dist', 1);
  rmSync(path(baseline));
  expect(release('check', 1)).toContain('缺少 current');
  release('rollback v1');
  expect(read(baseline)).toBe('v1');
}, 30000);

it('rejects unmatched audio and changed bytes at an immutable asset URL', () => {
  candidate(['CR-0001']);
  write('fixture/assets/cover-dark.png', 'wrong');
  expect(release('check', 1)).toContain('深色图解');
  candidate(['CR-0001']);
  write('fixture/assets/cover.png', 'wrong');
  expect(release('check', 1)).toContain('静态图解');
  candidate(['CR-0001']);
  write('fixture/assets/ryan.mp3', 'wrong');
  expect(release('check', 1)).toContain('Ryan');
  candidate(['CR-0001']);
  release('archive v1');
  write('fixture/assets/app.js', 'changed');
  expect(release('archive v2', 1)).toContain('同址变更');
  expect(read('dist/assets/app.js')).toBe('app');
}, 30000);
