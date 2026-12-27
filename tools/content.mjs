import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const hash = (value) => createHash('sha256').update(value).digest('hex');
const read = (path) => readFileSync(path, 'utf8').replace(/^\uFEFF/, '');
const json = (path) => JSON.parse(read(path));
const files = (dir) =>
  readdirSync(dir)
    .filter((x) => x !== '.gitkeep')
    .sort();
function check(ok, reason) {
  if (!ok) throw new Error(reason);
}
function title(value) {
  return (
    typeof value === 'string' && value.trim() !== '' && !/[<>"&]/.test(value)
  );
}

function inspect(dir, id, meta) {
  const path = (name) => join(dir, name);
  const has = (name) => existsSync(path(name)) && statSync(path(name)).size > 0;
  const text = existsSync(path('script.txt'))
    ? read(path('script.txt')).replaceAll('\r\n', '\n').trim()
    : '';
  const scriptHash = text && hash(text);
  const sentences = text
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  const approved = Boolean(text && meta.review?.script === scriptHash);
  const row = {
    id,
    title: meta.title,
    scriptHash,
    writing: !text ? '未写' : approved ? '已审' : '待审',
    audio: '未制作',
    art: '未制作',
    final: '未就绪',
    voices: [],
    issues: [],
  };
  const assets = [
    'audio/male.mp3',
    'audio/male.json',
    'audio/female.mp3',
    'audio/female.json',
  ];
  const image = 'illustration/cover.png';
  const darkImage = 'illustration/cover-dark.png';
  const description = 'illustration/alt.txt';
  const present = [...assets, image].filter(has);
  if (present.some((x) => x.startsWith('audio/'))) row.audio = '未齐';
  row.alt = has(description)
    ? read(path(description)).replaceAll('\r\n', '\n').trim()
    : '';
  const hasDark = existsSync(path(darkImage));
  if (present.includes(image) || hasDark || row.alt) row.art = '未齐';
  if (present.includes(image)) {
    const pngHash = (file) => {
      const png = readFileSync(path(file));
      if (png.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') {
        row.issues.push('图解 PNG 无效 ' + file);
        return;
      }
      return hash(png);
    };
    row.coverSha256 = pngHash(image);
    if (hasDark) row.darkCoverSha256 = pngHash(darkImage);
    if (!row.alt) row.issues.push('缺少图解替代文字');
    if (row.alt && row.coverSha256 && (!hasDark || row.darkCoverSha256))
      row.art = '齐全';
  }
  for (const [gender, voice] of [
    ['male', 'Ryan'],
    ['female', 'Serena'],
  ]) {
    const file = 'audio/' + gender;
    if (!present.includes(file + '.mp3') || !present.includes(file + '.json'))
      continue;
    try {
      const t = json(path(file + '.json'));
      check(
        text && t.voice === voice && t.scriptSha256 === scriptHash,
        '稿件或音色不匹配',
      );
      check(
        t.sha256 === hash(readFileSync(path(file + '.mp3'))),
        '录音摘要不匹配',
      );
      const ends = t.ends.flat();
      check(
        ends.length === sentences.length && t.lengths.length === ends.length,
        '句数不符',
      );
      let last = 0;
      const lines = sentences.map((text, i) => {
        const end = ends[i],
          start = last;
        check(
          t.lengths[i] === Array.from(text).length &&
            Number.isFinite(end) &&
            end > start,
          '句长或时间轴错误',
        );
        last = end;
        return { text, start, end };
      });
      row.voices.push({
        voice,
        lines,
        duration: last,
        gender,
        sha256: t.sha256,
      });
      if (t.timingQuality === 'estimated-review-required')
        row.issues.push(voice + ' 时间轴待复核');
    } catch (e) {
      row.issues.push(voice + ' ' + e.message);
    }
  }
  if (row.voices.length === 2) row.audio = '齐全';
  if (approved && row.art === '齐全' && row.audio === '齐全') {
    row.finalHash = hash(
      JSON.stringify([
        id,
        meta.title,
        scriptHash,
        row.coverSha256,
        ...(hasDark ? [row.darkCoverSha256] : []),
        row.alt,
        ...assets.map((file) =>
          hash(
            file.endsWith('.json')
              ? read(path(file)).replaceAll('\r\n', '\n')
              : readFileSync(path(file)),
          ),
        ),
      ]),
    );
    row.final =
      !row.issues.length && meta.review?.final === row.finalHash
        ? '已验收'
        : '待验收';
  }
  return row;
}

export function inventory(root, preview = false) {
  const base = join(root, 'concepts');
  const rows = new Map(),
    topics = [],
    ids = new Set(),
    used = new Set();
  for (const folder of files(base)) {
    const dir = join(base, folder);
    const meta = json(join(dir, 'concept.json'));
    const { id } = meta;
    check(
      /^CR-\d{4}$/.test(id) &&
        id !== 'CR-0000' &&
        title(meta.title) &&
        folder === id + '-' + meta.title,
      folder + ' 编号或名称错误',
    );
    check(!rows.has(id), '重复编号 ' + id);
    rows.set(id, { ...inspect(dir, id, meta), folder, topics: [] });
  }
  for (const file of files(join(root, 'topics'))) {
    const t = json(join(root, 'topics', file));
    check(
      /^TP-\d{3}$/.test(t.id) &&
        title(t.title) &&
        file === t.id + '-' + t.title + '.json' &&
        !ids.has(t.id),
      file + ' 专题编号或标题错误',
    );
    ids.add(t.id);
    check(
      title(t.category) &&
        Array.isArray(t.concepts) &&
        new Set(t.concepts).size === t.concepts.length,
      file + ' 缺少分类或篇目重复',
    );
    const entries = [];
    for (const id of t.concepts) {
      const row = rows.get(id);
      check(row, file + ' 引用了不存在的 ' + id);
      row.topics.push(t.id);
      if (row.final === '已验收' || (preview && row.finalHash)) {
        entries.push(id);
        used.add(id);
      }
    }
    if (entries.length)
      topics.push({ id: t.id, name: t.title, category: t.category, entries });
  }
  return {
    rows: [...rows.values()],
    topics,
    entries: [...used].map((id) => rows.get(id)),
  };
}

export function moduleSource({ topics, entries }) {
  const imports = [],
    items = [];
  entries.forEach((entry, i) => {
    const { folder, id, title, scriptHash, voices, alt, darkCoverSha256 } = entry;
    const file = (name) =>
      JSON.stringify('/content/concepts/' + folder + '/' + name);
    const url = (name) => file(name + '?url&no-inline');
    imports.push(
      'import cover' + i + ' from ' + url('illustration/cover.png') + ';',
    );
    if (darkCoverSha256)
      imports.push(
        'import darkCover' + i + ' from ' + url('illustration/cover-dark.png') + ';',
      );
    const pair = voices.map(({ gender, ...v }) => {
      const key = gender + i;
      imports.push(
        'import ' + key + ' from ' + url('audio/' + gender + '.mp3') + ';',
      );
      return '{...' + JSON.stringify(v) + ',url:' + key + '}';
    });
    items.push(
      JSON.stringify(id) +
        ':{scriptSha256:' +
        JSON.stringify(scriptHash) +
        ',id:' +
        JSON.stringify(id) +
        ',term:' +
        JSON.stringify(title) +
        ',alt:' +
        JSON.stringify(alt) +
        ',cover:cover' +
        i +
        (darkCoverSha256 ? ',darkCover:darkCover' + i : '') +
        ',voices:[' +
        pair.join(',') +
        ']}',
    );
  });
  return (
    imports.join('\n') +
    '\nexport const items={' +
    items.join(',') +
    '}; export const groups=' +
    JSON.stringify(topics) +
    ';'
  );
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  const { rows } = inventory('content');
  console.log(
    '概念数',
    rows.length,
    '｜下一编号 CR-' +
      String(
        Math.max(0, ...rows.map((r) => Number(r.id.slice(3)))) + 1,
      ).padStart(4, '0'),
  );
  for (const r of rows) {
    console.log(
      r.id,
      r.title,
      '｜文稿',
      r.writing,
      '｜音频',
      r.audio,
      '｜插画',
      r.art,
      '｜成品',
      r.final,
      '｜专题',
      r.topics.join(',') || '未编入',
      ...r.issues,
    );
    if (process.argv.includes(r.id))
      console.log({ script: r.scriptHash, final: r.finalHash });
  }
}
