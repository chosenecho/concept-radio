import { createRequire } from 'node:module';
import { join } from 'node:path';
import { existsSync } from 'node:fs';
import { preview } from 'vite';

export async function launch() {
  const require = createRequire(import.meta.url);
  const pkg = process.env.M1_PLAYWRIGHT || ['playwright',
    join(process.env.APPDATA ?? '', 'npm/node_modules/@playwright/cli/node_modules/playwright')]
    .find(p => { try { return Boolean(require.resolve(p)); } catch { return false; } });
  if (!pkg) throw Error('Set M1_PLAYWRIGHT to an installed Playwright package');
  const chrome = join(process.env.LOCALAPPDATA ?? '', 'ms-playwright/chromium_headless_shell-1228');
  const executablePath = process.env.M1_CHROMIUM ||
    ['', 'chrome-headless-shell-win64'].map(d => join(chrome, d, 'chrome-headless-shell.exe')).find(existsSync);
  return require(pkg).chromium.launch({ executablePath });
}

export async function serve(outDir) {
  return preview({ configFile: false, build: { outDir }, preview: { host: '127.0.0.1', port: 0, open: false } });
}
