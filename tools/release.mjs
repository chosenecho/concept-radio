import { execFileSync, execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { isDeepStrictEqual, parseArgs } from 'node:util';

const root = '.local/releases';
const current = root + '/current';
const read = (path) => readFileSync(path, 'utf8').trim();
const json = (path) => JSON.parse(read(path));
const write = (path, value) =>
  writeFileSync(path, JSON.stringify(value, null, 2) + '\n');
const hash = (data) => createHash('sha256').update(data).digest('hex');
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();

function check(ok, message) {
  if (!ok) throw new Error(message);
}

function archivePath(version) {
  check(
    /^v?\d(?:[\w.-]{0,61}[\w-])?$/.test(version),
    '版本号示例 0.1.0、v1、20261219-01',
  );
  return root + '/' + version;
}

function files(dir) {
  check(!lstatSync(dir).isSymbolicLink(), '产物不能使用链接 ' + dir);
  const result = {};
  function visit(prefix) {
    for (const name of readdirSync(dir + '/' + prefix).sort()) {
      const key = prefix + name;
      const path = dir + '/' + key;
      const stat = lstatSync(path);
      if (stat.isDirectory()) visit(key + '/');
      else {
        check(stat.isFile(), '产物中有非普通文件 ' + key);
        result[key] = hash(readFileSync(path));
      }
    }
  }
  visit('');
  return result;
}

function verify(version) {
  const path = archivePath(version);
  const report = json(path + '/report.json');
  const dist = path + '/dist';
  check(
    isDeepStrictEqual(files(dist), report.files),
    '归档文件校验失败 ' + version,
  );
  const metadata = json(dist + '/release.json');
  check(
    metadata.version === version &&
      metadata.catalogSha256 === report.files['catalog.json'],
    '版本或目录摘要不匹配 ' + version,
  );
  return {
    dist,
    metadata,
    files: report.files,
    catalog: json(dist + '/catalog.json'),
  };
}

function diff(before = [], after) {
  const old = new Map(before.map((item) => [item.id, item]));
  const next = new Map(after.map((item) => [item.id, item]));
  return {
    added: [...next.keys()].filter((id) => !old.has(id)),
    removed: [...old.keys()].filter((id) => !next.has(id)),
    changed: after.flatMap((item) => {
      const previous = old.get(item.id);
      if (!previous || isDeepStrictEqual(previous, item)) return [];
      const fields = Object.keys(item).filter(
        (key) => !isDeepStrictEqual(item[key], previous[key]),
      );
      if (!item.audio)
        return [{ id: item.id, fields, before: previous, after: item }];
      const voices = Object.keys(item.audio).filter(
        (voice) => previous.audio[voice] !== item.audio[voice],
      );
      return [{ id: item.id, fields, voices }];
    }),
  };
}

function validate(dist, catalog, assets, previous) {
  const urls = [
    ...read(dist + '/index.html').matchAll(/(?:src|href)="\/(assets\/[^"]+)"/g),
  ].map((m) => m[1]);
  check(
    urls.some((url) => url.endsWith('.js')),
    '缺少入口脚本',
  );
  for (const url of urls)
    check(assets[url], '缺少资源 ' + url);
  const audio = new Set();
  const covers = new Set();
  for (const [key, digest] of Object.entries(assets)) {
    if (!key.startsWith('assets/')) continue;
    check(
      !previous?.files[key] || previous.files[key] === digest,
      '不可变资源同址变更 ' + key,
    );
    if (key.endsWith('.mp3')) audio.add(digest);
    if (key.endsWith('.png')) covers.add(digest);
  }
  for (const article of catalog.articles ?? []) {
    check(article.revision && covers.has(article.coverSha256) &&
      covers.has(article.darkCoverSha256), article.id + ' 图文或双主题图解不完整');
  }
  for (const { id, revision, coverSha256, darkCoverSha256, audio: pair } of catalog.entries) {
    check(revision, id + ' 缺少成品摘要');
    check(covers.has(coverSha256), id + ' 缺少匹配的静态图解');
    if (darkCoverSha256)
      check(covers.has(darkCoverSha256), id + ' 缺少匹配的深色图解');
    for (const voice of ['Ryan', 'Serena'])
      check(audio.has(pair?.[voice]), id + ' 缺少匹配的音轨 ' + voice);
  }
}

function prepare(version, options) {
  const path = version === undefined ? undefined : archivePath(version);
  if (path) check(!existsSync(path), '版本已存在 ' + version);
  const previous = existsSync(current) ? verify(read(current)) : null;
  check(
    previous || !readdirSync(root).some((name) => /^v?\d/.test(name)),
    '已有归档但缺少 current，请先用 rollback 恢复基线',
  );
  const stage = mkdtempSync(root + '/stage-');
  const dist = stage + '/dist';
  try {
    // npm receives only the generated relative path, never a user-supplied version.
    execSync(`npm run build -- --outDir ${dist}`, { stdio: 'inherit' });
    const catalog = json(dist + '/catalog.json');
    const assets = files(dist);
    validate(dist, catalog, assets, previous);
    const changes = {
      baseline: previous?.metadata.version ?? null,
      entries: diff(previous?.catalog.entries, catalog.entries),
      topics: diff(previous?.catalog.topics, catalog.topics),
      articles: diff(previous?.catalog.articles, catalog.articles ?? []),
      readingTopics: diff(previous?.catalog.readingTopics, catalog.readingTopics ?? []),
    };
    const metadata = {
      version: version ?? null,
      createdAt: new Date().toISOString(),
      commit: git('rev-parse', 'HEAD'),
      dirty: Boolean(git('status', '--porcelain')),
      catalogSha256: assets['catalog.json'],
      entries: catalog.entries.length,
      topics: catalog.topics.length,
      articles: catalog.articles?.length ?? 0,
      readingTopics: catalog.readingTopics?.length ?? 0,
    };
    console.log(JSON.stringify({ ...metadata, changes }, null, 2));
    check(
      (metadata.entries && metadata.topics) || metadata.articles || options['allow-empty'],
      '空库需明确指定 --allow-empty',
    );
    const removed = [...new Set([
      ...changes.entries.removed,
      ...changes.topics.removed,
      ...changes.articles.removed,
      ...changes.readingTopics.removed,
    ])].sort();
    check(
      removed.join(',') ===
        (options['allow-remove'] ?? '').split(',').sort().join(','),
      '移除项与确认不一致，核对 --allow-remove=' + removed.join(','),
    );
    if (!path) return;
    write(dist + '/release.json', metadata);
    assets['release.json'] = hash(readFileSync(dist + '/release.json'));
    write(stage + '/report.json', { changes, files: assets });
    renameSync(stage, path);
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}

function restore(version, archive) {
  const stage = mkdtempSync(root + '/restore-');
  const next = stage + '/dist';
  const backup = stage + '/previous';
  try {
    cpSync(archive.dist, next, { recursive: true });
    check(isDeepStrictEqual(files(next), archive.files), '恢复副本校验失败');
    writeFileSync(stage + '/current', version + '\n');
    if (existsSync('dist')) renameSync('dist', backup);
    try {
      renameSync(next, 'dist');
      renameSync(stage + '/current', current);
    } catch (error) {
      if (!existsSync(next)) renameSync('dist', next);
      if (existsSync(backup)) renameSync(backup, 'dist');
      throw error;
    }
  } finally {
    if (existsSync(backup)) console.log('原 dist 保留在 ' + backup);
    else rmSync(stage, { recursive: true, force: true });
  }
  console.log('本地 dist 已切换到 ' + version);
}

try {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      'allow-empty': { type: 'boolean' },
      'allow-remove': { type: 'string' },
    },
  });
  const [action, version] = positionals;
  const build = action === 'check' || action === 'archive';
  check(
    (build || action === 'verify' || action === 'rollback') &&
      positionals.length === (action === 'check' ? 1 : 2) &&
      (build || !Object.keys(values).length),
    '用法 npm run release -- check | archive <版本> | verify <版本> | rollback <版本>',
  );
  mkdirSync(root, { recursive: true });
  if (build) prepare(version, values);
  if (version !== undefined) {
    const archive = verify(version);
    if (action === 'verify') console.log('归档校验通过', archive.metadata);
    else restore(version, archive);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
