import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

export function launch() {
  const require = createRequire(import.meta.url);
  const pkg = process.env.M1_PLAYWRIGHT || ['playwright',
    join(process.env.APPDATA ?? '', 'npm/node_modules/@playwright/cli/node_modules/playwright')]
    .find(p => { try { return Boolean(require.resolve(p)); } catch { return false; } });
  assert(pkg, 'Set M1_PLAYWRIGHT to the installed Playwright package');
  const chrome = join(process.env.LOCALAPPDATA ?? '', 'ms-playwright/chromium_headless_shell-1228');
  const executablePath = process.env.M1_CHROMIUM ||
    ['', 'chrome-headless-shell-win64'].map(d => join(chrome, d, 'chrome-headless-shell.exe')).find(existsSync);
  return require(pkg).chromium.launch({ executablePath });
}
