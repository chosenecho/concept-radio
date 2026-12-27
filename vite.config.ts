import { execFileSync } from 'node:child_process';
import { sharePages } from './tools/share-pages.mjs';
import { installPreview } from './tools/preview.mjs';
import { defineConfig } from 'vitest/config';
import { inventory, moduleSource, readingSource } from './tools/content.mjs';
import { resolve } from 'node:path';
import { normalizePath } from 'vite';
export default defineConfig(({ mode, command }) => {
  const root = resolve('content');
  const scan = () => inventory(root, command === 'serve' && mode === 'review');
  const published = command === 'build' ? scan() : null;
  if (published?.entries.length) {
    execFileSync(
      'python',
      ['-B', '-X', 'utf8', 'tools/validate_media.py', '--stdin'],
      {
        input: JSON.stringify(
          published.entries.map(({ id, folder }) => ({ id, folder })),
        ),
        stdio: ['pipe', 'inherit', 'inherit'],
      },
    );
  }
  return {
    plugins: [
      {
        name: 'concept-library',
        resolveId(id) {
          if (id === 'virtual:radio') return '\0virtual:radio';
          if (id === 'virtual:reading') return '\0virtual:reading';
        },
        load(id) {
          if (id === '\0virtual:reading')
            return readingSource(published ?? scan());
          if (id === '\0virtual:radio')
            return moduleSource(published ?? scan());
        },
        configureServer(server) {
          if (mode === 'review') installPreview(server, root);
          server.watcher.on('all', (_, path) => {
            if (normalizePath(path).startsWith(normalizePath(root) + '/')) {
              server.moduleGraph.invalidateAll();
              server.ws.send({ type: 'full-reload' });
            }
          });
        },
        generateBundle() {
          if (!published) return;
          const { topics, entries } = published;
          for (const page of sharePages(published))
            this.emitFile({ type: 'asset', ...page });
          this.emitFile({
            type: 'asset',
            fileName: 'catalog.json',
            source: JSON.stringify({
              topics,
              readingTopics: published.readingTopics,
              articles: published.articles.map(({ id, title, readingHash, coverSha256, darkCoverSha256 }) => ({
                id, title, revision: readingHash, coverSha256, darkCoverSha256,
              })),
              entries: entries.map(({ id, title, finalHash, coverSha256, darkCoverSha256, voices }) => ({
                id,
                title,
                revision: finalHash,
                coverSha256,
                darkCoverSha256,
                audio: Object.fromEntries(
                  voices.map((v: { voice: string; sha256: string }) => [
                    v.voice,
                    v.sha256,
                  ]),
                ),
              })),
            }),
          });
        },
      },
    ],
    test: { include: ['tests/**/*.test.ts'] },
    server: {
      watch: { ignored: ['**/.local/**', '**/local-tts/**'] },
      fs: {
        deny: [
          '.env',
          '.env.*',
          '*.{crt,pem}',
          '**/.git/**',
          '**/.local/**',
          '**/local-tts/**',
        ],
      },
    },
  };
});
