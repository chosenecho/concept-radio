// From repo root, Node 24 + FFmpeg + Python 3. No synthesis or remote calls.
import { createServer } from 'vite';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';

const server = await createServer({
  configFile: false, appType: 'custom', logLevel: 'silent',
  optimizeDeps: { noDiscovery: true, entries: [] },
  server: { middlewareMode: true, hmr: false, watch: null },
});
const load = (path) => server.ssrLoadModule('/src/' + path + '.ts');
try {
  const { allTerms, disciplines, termByIdMap } = await load('data/index');
  const { resolveLessonViewState } = await load('lessons/sync');
  const { RECORDED_TERM_IDS } = await load('playback/audioAvailability');
  const { EDITORIAL_SERIES } = await load('queue/editorial');
  const { createInitialQueueState, advanceQueueNext } = await load('queue/queueEngine');
  const { lessons } = await load('m1/content/index');
  // Production jobs are now derived from the runtime catalog. Inspect both real CLIs.
  const plan = (script) => {
    const { ids, blockers } = JSON.parse(execFileSync('python', ['tools/audio/' + script, '--json'],
      { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 }));
    const byId = new Set(ids);
    const groups = Object.fromEntries(disciplines.map((d) => [d.id,
      allTerms.filter((t) => t.discipline === d.id && byId.has(t.id)).map((t) => t.id),
    ]));
    return { groups, blockers };
  };
  const cloud = plan('generate_audio.py');
  const local = plan('generate_audio_local.py');
  const parsed = { cloud: cloud.groups, local: local.groups,
    blockers: { cloud: cloud.blockers, local: local.blockers } };
  const readFiles = (name) => JSON.parse(readFileSync('public/audio/' + name + '.json', 'utf8')).files;
  const disk = readdirSync('public/audio', { recursive: true })
    .filter((f) => f.endsWith('.mp3')).map((f) => '/audio/' + f.replaceAll('\\', '/'));
  const v1 = readFiles('manifest'), v2 = readFiles('manifest-v2');
  const stale = (list) => list.filter((url) => !disk.includes(url));
  const missing = (list) => disk.filter((url) => !list.includes(url));
  function measure(url) {
    const result = spawnSync('ffmpeg', ['-nostdin', '-hide_banner', '-xerror', '-nostats',
      '-i', 'public' + url, '-af', 'ebur128=peak=true:framelog=verbose',
      '-progress', 'pipe:1', '-f', 'null', '-'], { encoding: 'utf8', windowsHide: true });
    if (result.status !== 0) throw result.error ?? Error(url + result.stderr);
    const seconds = Number([...result.stdout.matchAll(/out_time_us=(\d+)/g)].at(-1)[1]) / 1e6;
    const lufs = Number(result.stderr.match(/I:\s+([-\d.]+) LUFS/)[1]);
    const peak = Number(result.stderr.match(/Peak:\s+([-\d.]+) dBFS/)[1]);
    return { seconds, lufs, peak };
  }
  const rows = allTerms.map((term) => {
    const { id, discipline, relatedIds, audioUrl } = term;
    const state = resolveLessonViewState({ term, stageIndex: 0, sentenceIndex: 0 });
    const text = term.stages.map((s) => s.spoken).join('');
    const audio = existsSync('public' + audioUrl) ? measure(audioUrl) : null;
    const cross = (term.crossLinks ?? []).map((c) => c.id);
    const targets = [...new Set([...relatedIds, ...cross])];
    const spans = state.sentences;
    const badSpans = state.hasExactTiming && audio ? spans.filter((s, i) =>
      s.startSec < 0 || s.endSec <= s.startSec || s.endSec > audio.seconds + 0.1 ||
      (i > 0 && s.startSec < spans[i - 1].startSec)).length : null;
    return {
      id, discipline, title: term.term, level: term.level, stages: term.stages.length,
      chars: text.length, sentences: spans.length, longest: Math.max(...spans.map((s) => s.text.length)),
      question: /[？?]/.test(text), visual: /如图|看图|图中|画面中|屏幕上|看左边|看右边/.test(text),
      digit: /[0-9]/.test(text), latin: /[a-z]/i.test(text),
      cloud: parsed.cloud[discipline]?.includes(id) ?? false,
      local: parsed.local[discipline]?.includes(id) ?? false,
      audio, timed: state.hasExactTiming, badSpans, extension: state.hasExtension,
      firstSec: spans[0]?.startSec, longestSpan: state.hasExactTiming
        ? Math.max(...spans.map((s) => s.endSec - s.startSec)) : null,
      staticAudio: RECORDED_TERM_IDS.has(id), related: relatedIds.length, cross: cross.length,
      invalid: targets.filter((t) => !termByIdMap.has(t)),
      recordedNeighbors: targets.filter((t) => disk.includes(termByIdMap.get(t)?.audioUrl)).length,
    };
  });
  const ctx = { customPlaylists: [], starredIds: [], masteredIds: [], skipMastered: true,
    recentPlayedIds: [], recordedTermIds: RECORDED_TERM_IDS, preferRecordedInDefault: true,
    canUseSpeech: true };
  const path = [];
  let state = createInitialQueueState(ctx);
  for (let i = 0; i < 30; i++) {
    path.push(state.currentTermId);
    ctx.recentPlayedIds.unshift(state.currentTermId);
    const step = advanceQueueNext(state, ctx, 'natural');
    if (!step.didAdvance) break;
    state = step.state;
  }
  const result = {
    rows, path, disciplines: disciplines.map((d) => d.id), parsed,
    disk: disk.length, orphan: missing(allTerms.map((t) => t.audioUrl)),
    v1: { count: v1.length, stale: stale(v1), missing: missing(v1) },
    v2: { count: v2.length, stale: stale(v2), missing: missing(v2) },
    series: EDITORIAL_SERIES.map((s) => [s.id, s.steps.map((t) => t.termId)]),
    prototype: lessons.map((l) => ({ id: l.id, ...measure(l.audio) })),
  };
  if (process.argv.includes('--csv')) {
    const table = [
      ['ID','学科','标题','难度','口播字符','切句数','最长句字符','问号','拉丁字母','云端可解析','本地可解析',
        'MP3','时长秒','综合响度LUFS','真峰值dBTP','时间轴结构匹配','越界或异常句数','首句起点秒','最长句秒',
        '思考扩展','相关边','跨链','有录音的邻居','默认顺序'],
      ...rows.map((r) => [r.id,r.discipline,r.title,r.level,r.chars,r.sentences,r.longest,r.question,
        r.latin,r.cloud,r.local,!!r.audio,r.audio?.seconds.toFixed(3),r.audio?.lufs,r.audio?.peak,r.timed,
        r.badSpans,r.firstSec,r.longestSpan?.toFixed(2),r.extension,r.related,r.cross,r.recordedNeighbors,
        path.indexOf(r.id) + 1 || null]),
    ];
    const cell = (v) => '"' + String(v ?? '').replaceAll('"', '""') + '"';
    process.stdout.write('\uFEFF' + table.map((line) => line.map(cell).join(',')).join('\n') + '\n');
  } else {
    process.stdout.write(JSON.stringify(result, null, 2) + '\n');
  }
} finally {
  await server.close();
}
