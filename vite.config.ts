import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, readFileSync } from 'node:fs';
import { isAbsolute, join, relative, resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { createServer, normalizePath, type Plugin } from 'vite';
import { configDefaults, defineConfig } from 'vitest/config';
import { separateReadings } from './src/data/reading.ts';

// Keep search, narration and playback available even if a secondary reading
// request fails. Only the production bundle uses the split representation.
function splitReadings(): Plugin {
  return {
    name: 'split-term-readings',
    apply: 'build',
    enforce: 'pre',
    async load(id) {
      if (normalizePath(id) !== normalizePath(resolve('src/data/terms.ts'))) return;
      const loader = await createServer({
        configFile: false, appType: 'custom', logLevel: 'silent',
        optimizeDeps: { noDiscovery: true, entries: [] },
        server: { middlewareMode: true, hmr: false, watch: null },
      });
      try {
        const { allTerms } = await loader.ssrLoadModule('/src/data/terms.ts');
        const { core, groups } = separateReadings(allTerms);
        const urls: Record<string, string> = {};
        for (const [discipline, notes] of groups) {
          const source = JSON.stringify(notes);
          const hash = createHash('sha256').update(source).digest('hex').slice(0, 16);
          const fileName = 'assets/reading-' + discipline + '.' + hash + '.json';
          this.emitFile({ type: 'asset', fileName, source });
          urls[discipline] = '/' + fileName;
        }
        return 'export const allTerms = ' + JSON.stringify(core) +
          '; export const readingFiles = ' + JSON.stringify(urls) + ';';
      } finally {
        await loader.close();
      }
    },
  };
}

function inside(parent: string, path: string) {
  const rel = relative(parent, path);
  return !isAbsolute(rel) && !rel.startsWith('..');
}

function listeningAssets(): Plugin {
  const location = process.env.M1B_CATALOG;
  const assets = resolve('public');
  const source = location ? resolve(location) : assets;
  let catalog: { scope: string; episodes: {audioUrl: string; sha256: string}[] };
  return {
    name: 'copy-listening-assets',
    apply: 'build',
    enforce: 'pre',
    configResolved(config) {
      // Validate before Vite empties the output. Neither private inputs nor the entire
      // public/episodes directory are copied into a release.
      const output = resolve(config.root, config.build.outDir);
      if (location && inside(assets, source)) throw Error('Keep private catalog inputs outside public/');
      if (inside(source, output) || inside(output, source)) throw Error('Catalog and output overlap');
      const args = ['tools/catalog/catalog.mjs', 'compile'];
      if (location) args.push(source);
      catalog = JSON.parse(execFileSync(process.execPath, args, { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 }));
      // The built-in catalog is for local listening, even in a production build.
      if (config.mode === 'public-release' && (!location || catalog.scope !== 'public')) {
        throw Error('Public release requires an explicit public M1B_CATALOG');
      }
      if (location && catalog.scope !== 'public' && !inside(resolve('.vitest'), output)) {
        throw Error('Use --outDir .vitest/<isolated-build> for non-public catalogs');
      }
    },
    load(id) {
      if (location && normalizePath(id) === normalizePath(resolve('src/episodes/builtin.ts'))) {
        return 'export const input = ' + JSON.stringify(catalog) + ';';
      }
    },
    buildStart() {
      const emitted = new Set<string>();
      for (const { audioUrl, sha256 } of catalog.episodes) {
        if (emitted.has(audioUrl)) continue;
        const bytes = readFileSync(join(source, audioUrl));
        if (createHash('sha256').update(bytes).digest('hex') !== sha256) throw Error('Audio changed: ' + audioUrl);
        this.emitFile({ type: 'asset', fileName: audioUrl.slice(1), source: bytes });
        emitted.add(audioUrl);
      }
    },
    writeBundle({ dir }) {
      if (!dir) throw Error('Expected a production output directory');
      cpSync(assets, dir, {
        recursive: true,
        filter: path => !['m1-audio', 'episodes'].includes(relative(assets, path)),
      });
    },
  };
}

export default defineConfig({
  // Recovery exercises create full project copies under .vitest.
  test: { exclude: [...configDefaults.exclude, '**/.vitest/**'] },
  plugins: [react(), listeningAssets(), splitReadings()],
  optimizeDeps: {
    entries: ['index.html', 'concept-sample.html'],
  },
  build: {
    copyPublicDir: false,
    rolldownOptions: {
      input: { main: 'index.html', 'concept-sample': 'concept-sample.html' },
      output: {
        codeSplitting: {
          groups: [
            { name: 'vendor', test: /node_modules/ },
            { name: 'terms', test: /\/src\/data\/terms\.ts$/ },
          ],
        },
      },
    },
  },
});
