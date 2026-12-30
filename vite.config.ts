import { execFileSync } from 'node:child_process';
import { installPreview } from './tools/preview.mjs';
import { defineConfig } from 'vitest/config';
import { inventory, moduleSource } from './tools/content.mjs';
import { resolve } from 'node:path';
import { normalizePath } from 'vite';
export default defineConfig(({ mode, command }) => {
  const root = resolve('content');
  const scan = () => inventory(root, command === 'serve' && mode === 'review');
  const published = command === 'build' ? scan() : null;
  const omitFourthBatch = published &&
    !published.topics.some(({ id }) => id >= 'TP-030') &&
    !published.entries.some(({ id }) => id >= 'CR-0175');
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
        enforce: 'pre',
        resolveId(id) {
          if (id === 'virtual:radio') return '\0virtual:radio';
          if (omitFourthBatch && id === './art04/index.js') return '\0empty-art04';
        },
        load(id) {
          if (id === '\0empty-art04')
            return 'export const palettes = {}, scenes = {}, paths = {};';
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
          this.emitFile({
            type: 'asset',
            fileName: 'catalog.json',
            source: JSON.stringify({
              topics,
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
    // Keep the dependency scanner out of local model environments and previews.
    optimizeDeps: { entries: ['index.html'] },
    server: {
      watch: { ignored: ['**/.local/**', '**/.scratch/**', '**/local-tts/**'] },
      fs: {
        deny: [
          '.env',
          '.env.*',
          '*.{crt,pem}',
          '**/.git/**',
          '**/.local/**',
          '**/.scratch/**',
          '**/local-tts/**',
        ],
      },
    },
  };
});
