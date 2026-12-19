import { defineConfig } from 'vitest/config';
import { inventory, moduleSource } from './tools/content.mjs';
import { resolve } from 'node:path';
import { normalizePath } from 'vite';
export default defineConfig(({ mode, command }) => {
  const root = resolve('content');
  const scan = () => inventory(root, command === 'serve' && mode === 'review');
  const published = command === 'build' ? scan() : null;
  return {
    plugins: [
      {
        name: 'concept-library',
        resolveId(id) {
          if (id === 'virtual:radio') return '\0virtual:radio';
        },
        load(id) {
          if (id === '\0virtual:radio')
            return moduleSource(published ?? scan());
        },
        configureServer(server) {
          server.watcher.on('all', (_, path) => {
            if (normalizePath(path).startsWith(normalizePath(root) + '/')) {
              server.moduleGraph.invalidateAll();
              server.ws.send({ type: 'full-reload' });
            }
          });
        },
        generateBundle(_, bundle) {
          if (!published) return;
          const { topics, entries } = published;
          const scenes = Object.values(bundle).flatMap((b) =>
            b.type === 'chunk' &&
            b.facadeModuleId
              ?.replaceAll('\\', '/')
              .endsWith('/illustration/scene.mjs')
              ? ['/' + b.fileName]
              : [],
          );
          this.emitFile({
            type: 'asset',
            fileName: 'catalog.json',
            source: JSON.stringify({
              topics,
              entries: entries.map(({ id, title }) => ({ id, title })),
              scenes,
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
