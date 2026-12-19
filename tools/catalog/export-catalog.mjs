import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('../../', import.meta.url));

export async function loadCatalog(
  titles = JSON.parse(readFileSync(new URL('../../src/data/recording-titles.json', import.meta.url), 'utf8')),
) {
  const server = await createServer({
    root, configFile: false, appType: 'custom', logLevel: 'silent',
    optimizeDeps: { noDiscovery: true, entries: [] },
    server: { middlewareMode: true, hmr: false, watch: null },
  });
  try {
    const { allTerms, disciplines } = await server.ssrLoadModule('/src/data/index.ts');
    const { resolveSpokenTitle, splitSentences, resolveTitleAudioUrl } =
      await server.ssrLoadModule('/src/playback/usePlaybackSession.ts');
    const groups = new Set(disciplines.map(d => d.id));
    if (!allTerms.length || !groups.size) throw Error('空词库或学科表');
    if (groups.size !== disciplines.length) throw Error('学科 ID 重复');
    const missing = new Set(groups);
    const ids = new Set();
    const rows = allTerms.map(entry => {
      const { id, discipline, term, audioUrl } = entry;
      if (!groups.has(discipline)) throw Error('未登记学科 ' + discipline);
      missing.delete(discipline);
      if (ids.has(id)) throw Error('词条 ID 重复 ' + id);
      ids.add(id);
      if (![id, discipline].every(s => /^[a-zA-Z0-9_-]+$/.test(s)) ||
          audioUrl !== '/audio/' + discipline + '/' + id + '.mp3') throw Error('非法音频路径 ' + audioUrl);
      const spokenTitle = resolveSpokenTitle(entry);
      const spoken = entry.stages.map(s => s.spoken);
      if (!spokenTitle || !spoken.length || spoken.some(s => !s?.trim())) throw Error('空口播 ' + id);
      const recorded = existsSync(root + 'public' + audioUrl);
      const titleMode = recorded ? titles[id] : 'none';
      if (!['embedded', 'none'].includes(titleMode)) throw Error('缺少有效的录音题头标记 ' + id);
      return { id, discipline, term, audioUrl, spoken, spokenTitle, sentences: spoken.map(splitSentences),
        recorded, titleMode, titleAudioUrl: resolveTitleAudioUrl(entry) };
    });
    if (missing.size) throw Error('学科没有导出词条 ' + [...missing].join(', '));
    for (const id of Object.keys(titles)) if (!ids.has(id)) throw Error('未知录音题头 ' + id);
    return rows;
  } finally {
    await server.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.stdout.write(JSON.stringify(await loadCatalog()));
