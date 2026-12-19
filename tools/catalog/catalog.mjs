// Read-only checks use the exact same runtime data and catalog parser as the app.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, join, relative, isAbsolute } from 'node:path';
import { createServer } from 'vite';

const root = resolve(import.meta.dirname, '../..');
const sha = data => createHash('sha256').update(data).digest('hex');
const digestText = cues => sha(cues.map(c => c.text).join(''));
const mp3 = (directory, e) => join(directory, e.audioUrl);
const run = (...args) => execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-xerror', ...args],
  { maxBuffer: 128 * 1024 * 1024 });
function duration(path) {
  const pcm = run('-f', 'mp3', '-i', path, '-f', 's16le', '-ar', '22050', '-ac', '1', '-');
  if (!pcm.length || !pcm.some(sample => sample)) throw Error('No speech signal: ' + path);
  return pcm.length / 44100;
}

function fixture(directory, builtin) {
  const local = relative(resolve(root, '.vitest'), directory);
  if (!local || local.startsWith('..') || isAbsolute(local) || existsSync(directory)) {
    throw Error('Choose a new directory under .vitest for the engineering fixture');
  }
  const original = builtin.episodes[0];
  if (!original || original.cues.length < 6) throw Error('Fixture needs a recording with at least six cues');
  mkdirSync(join(directory, 'episodes'), {recursive: true});
  const episodes = ['片段一', '片段二', '片段三'].map((title, i) => {
    const episodeId = 'fixture-' + (i + 1);
    const pair = original.cues.slice(i * 2, i * 2 + 2);
    const start = pair[0].start;
    const bytes = run('-i', mp3(join(root, 'public'), original), '-ss', String(start),
      '-t', String(pair[1].end - start), '-c:a', 'libmp3lame', '-f', 'mp3', '-');
    const sha256 = sha(bytes);
    const audioUrl = '/episodes/' + episodeId + '.' + sha256.slice(0,16) + '.mp3';
    const path = join(directory, audioUrl);
    writeFileSync(path, bytes);
    const seconds = Number(duration(path).toFixed(3));
    const cut = Number((pair[1].start - start).toFixed(3));
    const cues = [{ ...pair[0], paragraph: 0, start: 0, end: cut },
      { ...pair[1], paragraph: 1, start: cut, end: seconds }];
    return { ...original, episodeId, title, revision: 'excerpt-v1', audioUrl, sha256, duration: seconds,
      cues, scriptSha256: digestText(cues), deconstruct: [], production: { voice: 'fixture excerpt', parameters: '1x' } };
  });
  const steps = episodes.map(({episodeId, revision}) => ({episodeId, revision, bridgeReason: '工程切篇验证'}));
  const data = { schema: 1, scope: 'fixture', version: 'fixture-v1', episodes, alternates: [],
    series: { id: 'fixture-series', title: '工程联测', subtitle: '录音片段', summary: '仅供测试', steps } };
  writeFileSync(join(directory, 'catalog.json'), JSON.stringify(data, null, 2) + '\n');
}

async function main() {
  const [command, location] = process.argv.slice(2);
  if (!['fixture', 'check', 'compile'].includes(command) || (command === 'fixture' && !location)) {
    throw Error('catalog.mjs check [directory] | fixture .vitest/<new-directory>');
  }
  const dir = location ? resolve(location) : join(root, 'public');
  const server = await createServer({
    root, configFile: false, appType: 'custom', logLevel: 'silent',
    optimizeDeps: { noDiscovery: true, entries: [] },
    server: { middlewareMode: true, hmr: false, watch: null },
  });
  try {
    const { input: builtin } = await server.ssrLoadModule('/src/episodes/builtin.ts');
    const { createCatalog } = await server.ssrLoadModule('/src/episodes/catalog.ts');
    if (command === 'fixture') fixture(dir, builtin);
    const data = location ? JSON.parse(readFileSync(join(dir, 'catalog.json'), 'utf8')) : builtin;
    if (location && data.version === 'empty' && !data.episodes?.length) {
      throw Error('An external catalog must contain at least one episode');
    }
    const catalog = createCatalog(data);
    const { approvedSeries, alternates } = catalog;
    const { EDITORIAL_SERIES } = await server.ssrLoadModule('/src/queue/editorial.ts');
    if (EDITORIAL_SERIES.some(s => s.id === approvedSeries.id)) throw Error('Reserved series ID: ' + approvedSeries.id);
    const reviewed = createCatalog(builtin);
    const selectedRevisions = new Map();
    const episodes = data.episodes.map(row => {
      const e = catalog.getEpisode(row.episodeId, row.revision);
      const path = mp3(dir, e);
      if (digestText(e.cues) !== e.scriptSha256) throw Error('Script SHA-256 mismatch: ' + e.episodeId);
      if (sha(readFileSync(path)) !== e.sha256) throw Error('Audio SHA-256 mismatch: ' + path);
      if (Math.abs(duration(path) - e.duration) > .001) {
        throw Error('Decoded duration mismatch: ' + path);
      }
      if (e.episodeId.startsWith('fixture-') && data.scope !== 'fixture') throw Error('Fixture isolation required');
      if (data.scope === 'public' && (row.publicRights !== true || builtin.episodes.some(track => track.sha256 === e.sha256))) {
        throw Error('Missing public rights: ' + e.episodeId);
      }
      const { stageStarts: _starts, timings: _timings, ...fields } = e;
      const result = { ...fields, approval: row.approval, quality: row.quality, titleMode: row.titleMode };
      if (location) {
        // Preserve the original M1a identity only when its complete content is unchanged.
        const base = reviewed.getEpisode(e.episodeId, e.revision);
        if (base && JSON.stringify(base) === JSON.stringify(e)) return result;
        if (![row.production?.voice, row.production?.parameters].every(s => typeof s === 'string' && s.trim())) {
          throw Error('Missing production details: ' + e.episodeId);
        }
        const revision = e.revision + '-' + sha(JSON.stringify([result, row.production.voice, row.production.parameters])).slice(0,16);
        if (catalog.getEpisode(e.episodeId) === e) selectedRevisions.set(e.episodeId, revision);
        result.revision = revision;
      }
      return result;
    });
    for (const ref of [...approvedSeries.steps, ...alternates]) {
      ref.revision = selectedRevisions.get(ref.episodeId) ?? ref.revision;
    }
    const output = { schema: 1, scope: data.scope, version: data.version, series: approvedSeries, alternates, episodes };
    if (location) output.version += '-' + sha(JSON.stringify(output)).slice(0,16);
    const selected = createCatalog(output);
    const seconds = selected.approvedSeries.steps.reduce((n, step) => n + selected.getEpisode(step.episodeId).duration, 0);
    process.stdout.write(JSON.stringify(command === 'compile' ? output : {
      scope: output.scope, version: output.version, steps: approvedSeries.steps, seconds: +seconds.toFixed(3),
      revisions: episodes.length, alternates: alternates.length,
    }) + '\n');
  } finally {
    await server.close();
  }
}

await main();
